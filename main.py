"""FastAPI inference for the notebook's six-class emotion classifier."""
import pickle
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, RedirectResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
from keras.models import load_model
from keras.utils import pad_sequences

BASE_DIR = Path(__file__).resolve().parent
ARTIFACTS = BASE_DIR / "Artifacts"
STATIC = BASE_DIR / "static"
LABELS = ("sadness", "joy", "love", "anger", "fear", "surprise")
MAX_LENGTH = 50


class TextInput(BaseModel):
    text: str = Field(min_length=1, max_length=2000, examples=["I feel so happy today!"])


class PredictionResponse(BaseModel):
    text: str
    predicted_emotion: str
    confidence: float
    all_probabilites: dict[str, float]  # Preserve the existing frontend field name.


class HealthResponse(BaseModel):
    status: str
    model_loaded: bool


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.model = load_model(ARTIFACTS / "BiGRU_Model.keras", compile=False)
    with (ARTIFACTS / "tokenizer.pkl").open("rb") as file:
        app.state.tokenizer = pickle.load(file)
    try:
        yield
    finally:
        app.state.model = None
        app.state.tokenizer = None


app = FastAPI(title="Emotion Classifier", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)
if STATIC.is_dir():
    app.mount("/static", StaticFiles(directory=STATIC), name="static")


@app.get("/", include_in_schema=False)
def homepage():
    index = STATIC / "index.html"
    if index.is_file():
        return FileResponse(index)
    return RedirectResponse("/docs")


@app.get("/health", response_model=HealthResponse)
def health():
    return HealthResponse(
        status="Server is running",
        model_loaded=app.state.model is not None and app.state.tokenizer is not None,
    )


@app.post("/predict", response_model=PredictionResponse)
def predict(payload: TextInput):
    if not payload.text.strip():
        raise HTTPException(422, "Please enter a sentence.")

    # The training notebook passes raw strings directly to the fitted tokenizer.
    sequences = app.state.tokenizer.texts_to_sequences([payload.text])
    inputs = pad_sequences(sequences, maxlen=MAX_LENGTH, padding="post", truncating="post")
    scores = app.state.model.predict(inputs, verbose=0)[0]
    best = int(scores.argmax())
    return PredictionResponse(
        text=payload.text,
        predicted_emotion=LABELS[best],
        confidence=float(scores[best]),
        all_probabilites=dict(zip(LABELS, map(float, scores), strict=True)),
    )
 