"""Bhavana: serve the homepage while the emotion classifier warms up."""
import logging
import pickle
from concurrent.futures import ThreadPoolExecutor
from contextlib import asynccontextmanager
from pathlib import Path
from threading import Lock
from time import perf_counter

from fastapi import FastAPI, HTTPException, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, RedirectResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from preprocessing import MAX_LENGTH, prepare

BASE_DIR = Path(__file__).resolve().parent
ARTIFACTS = BASE_DIR / "Artifacts"
STATIC = BASE_DIR / "static"
LABELS = ("sadness", "joy", "love", "anger", "fear", "surprise")
log = logging.getLogger("uvicorn.error")
inference_lock = Lock()


class TextInput(BaseModel):
    text: str = Field(min_length=1, max_length=2000, examples=["I feel so happy today!"])


class PredictionResponse(BaseModel):
    text: str
    predicted_emotion: str
    confidence: float
    token_count: int
    unknown_tokens: int
    truncated: bool
    all_probabilites: dict[str, float]  # Existing frontend spelling.


class HealthResponse(BaseModel):
    status: str
    model_loaded: bool


def load_classifier():
    start = perf_counter()
    try:
        # Keep these imports out of the server's startup path.
        from keras.models import load_model
        from keras.utils import pad_sequences

        log.info("Keras imports completed in %.2fs", perf_counter() - start)
        imported = perf_counter()
        model = load_model(ARTIFACTS / "BiGRU_Model.keras", compile=False)
        # Only use the trusted tokenizer from the training notebook.
        with (ARTIFACTS / "tokenizer.pkl").open("rb") as file:
            tokenizer = pickle.load(file)
        log.info("Model and tokenizer loaded in %.2fs", perf_counter() - imported)
        return model, tokenizer, pad_sequences
    except Exception:
        log.exception("Classifier startup failed")
        raise


@asynccontextmanager
async def lifespan(app: FastAPI):
    with ThreadPoolExecutor(max_workers=1) as pool:
        app.state.classifier = pool.submit(load_classifier)
        yield


app = FastAPI(title="Emotion Classifier", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["GET", "HEAD", "POST"],
    allow_headers=["*"],
)
if STATIC.is_dir():
    app.mount("/static", StaticFiles(directory=STATIC), name="static")


@app.head("/", include_in_schema=False)
@app.get("/", include_in_schema=False)
def homepage():
    index = STATIC / "index.html"
    if index.is_file():
        return FileResponse(index)
    return RedirectResponse("/docs")


@app.get("/health", response_model=HealthResponse)
def health(response: Response):
    response.headers["Cache-Control"] = "no-store"
    job = app.state.classifier
    if not job.done():
        return HealthResponse(status="Model loading", model_loaded=False)
    if job.exception() is not None:
        response.status_code = 503
        return HealthResponse(status="Model loading failed", model_loaded=False)
    return HealthResponse(status="Server is running", model_loaded=True)


@app.post("/predict", response_model=PredictionResponse)
def predict(payload: TextInput):
    if not payload.text.strip():
        raise HTTPException(422, "Please enter a sentence.")
    job = app.state.classifier
    if not job.done():
        raise HTTPException(503, "Model is starting. Try again shortly.",
                            headers={"Retry-After": "5"})
    if job.exception() is not None:
        raise HTTPException(503, "Model unavailable. Please contact the site owner.")
    model, tokenizer, pad_sequences = job.result()
    try:
        tokens, unknown, truncated = prepare(payload.text, tokenizer)
    except ValueError as exc:
        raise HTTPException(422, str(exc)) from exc
    with inference_lock:
        inputs = pad_sequences([tokens], maxlen=MAX_LENGTH, padding="post", truncating="post")
        scores = model.predict(inputs, verbose=0)[0]
    best = int(scores.argmax())
    return PredictionResponse(
        text=payload.text,
        token_count=len(tokens),
        unknown_tokens=unknown,
        truncated=truncated,
        predicted_emotion=LABELS[best],
        confidence=float(scores[best]),
        all_probabilites=dict(zip(LABELS, map(float, scores), strict=True)),
    )
