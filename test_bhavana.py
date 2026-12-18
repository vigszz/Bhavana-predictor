"""API tests with deterministic stand-ins. No model download required."""
from threading import Event
from unittest import TestCase
from unittest.mock import Mock, patch

import numpy as np
from fastapi.testclient import TestClient

from main import app
from preprocessing import normalize, prepare


class Vocabulary:
    word_index = {"<unk>": 1, "im": 2, "cant": 3, "dont": 4, "happy": 5,
                  "ive": 6, "well": 7, "youre": 8}
    num_words = 8
    oov_token = "<unk>"

    def texts_to_sequences(self, texts):
        return [[self.word_index.get(word, 1) for word in line.split()] for line in texts]


class TestBhavana(TestCase):
    def test_contractions(self):
        vocab = Vocabulary()
        self.assertEqual(normalize("I’m CAN'T don't I’ve", vocab), "im cant dont ive")
        self.assertEqual(normalize("we'll you're", vocab), "we'll you're")
        vocab.word_index = {**vocab.word_index, "can't": 2}
        self.assertEqual(normalize("can't", vocab), "can't")

    def test_window(self):
        self.assertEqual(prepare("happy " * 49 + "??? happy", Vocabulary()), ([5]*49+[1], 1, True))
        with self.assertRaises(ValueError):
            prepare("??? " * 50 + "happy", Vocabulary())

    def test_startup_and_prediction(self):
        gate = Event()
        model = Mock()
        model.predict.return_value = np.array([[.3, .4, .1, .1, .05, .05]])
        pad = Mock(return_value=np.zeros((1, 50)))

        def load():
            gate.wait(5)
            return model, Vocabulary(), pad

        with patch("main.load_classifier", load), TestClient(app) as client:
            self.assertFalse(client.get("/health").json()["model_loaded"])
            self.assertEqual(client.post("/predict", json={"text":"happy"}).status_code, 503)
            gate.set()
            app.state.classifier.result(3)
            self.assertTrue(client.get("/health").json()["model_loaded"])
            for bad in ["  ", "???", "x"*2001]:
                self.assertEqual(client.post("/predict", json={"text": bad}).status_code, 422)
            model.predict.assert_not_called()
            text = "I’m happy xyz"
            result = client.post("/predict", json={"text": text}).json()
            self.assertEqual(result["text"], text)
            self.assertEqual(result["predicted_emotion"], "joy")
            self.assertEqual(result["unknown_tokens"], 1)
            self.assertEqual(result["token_count"], 3)
            self.assertEqual(len(result["all_probabilites"]), 6)
            self.assertEqual(pad.call_args.args[0], [[2, 5, 1]])

    def test_failed_load(self):
        with patch("main.load_classifier", side_effect=RuntimeError), TestClient(app) as client:
            app.state.classifier.exception(3)
            self.assertEqual(client.get("/health").status_code, 503)
            self.assertEqual(client.post("/predict", json={"text":"happy"}).status_code, 503)
