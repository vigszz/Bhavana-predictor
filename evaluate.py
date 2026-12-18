"""Compare the original and revised tokenizer on labeled CSV rows."""
import argparse
import csv

import numpy as np

from main import LABELS, load_classifier
from preprocessing import MAX_LENGTH, normalize


def metrics(truth, scores):
    matrix = np.zeros((len(LABELS), len(LABELS)), dtype=int)
    np.add.at(matrix, (truth, scores.argmax(axis=1)), 1)
    totals = matrix.sum(axis=0) + matrix.sum(axis=1)
    f1 = 2 * np.diag(matrix) / np.maximum(1, totals)
    print(f"Accuracy {matrix.trace()/len(truth):.3f}  Macro F1 {f1.mean():.3f}")
    for label, row, value in zip(LABELS, matrix, f1):
        print(f"{label:10} F1 {value:.3f}  {row}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("csv_path", help="CSV with text and label columns")
    args = parser.parse_args()
    with open(args.csv_path, encoding="utf-8-sig", newline="") as source:
        rows = list(csv.DictReader(source))
    if not rows:
        parser.error("No examples found")
    texts = [row["text"] for row in rows]
    truth = np.array([LABELS.index(row["label"].strip().lower()) for row in rows])
    if len(set(truth)) < len(LABELS):
        print("Missing classes count as zero in six-class macro F1.")
    model, tokenizer, pad = load_classifier()
    original = tokenizer.texts_to_sequences(texts)
    revised = tokenizer.texts_to_sequences([normalize(t, tokenizer) for t in texts])
    unknown = tokenizer.word_index[tokenizer.oov_token]
    covered = np.array([any(i != unknown for i in seq[:MAX_LENGTH]) for seq in revised])
    changed = np.array([a[:MAX_LENGTH] != b[:MAX_LENGTH] for a, b in zip(original, revised)])
    print("Rows", len(rows), "Changed inputs", changed.sum(), "Rejected by revised API", (~covered).sum())
    print("Matrix rows are true labels. Columns follow", LABELS)
    if not covered.any():
        return
    for name, sequences in [("Original", original), ("Revised", revised)]:
        inputs = pad(sequences, maxlen=MAX_LENGTH, padding="post", truncating="post")
        scores = model.predict(inputs, verbose=0)
        print(name, "on the same accepted rows")
        metrics(truth[covered], scores[covered])
        subset = covered & changed
        if subset.any():
            print("Changed-row accuracy", (scores[subset].argmax(axis=1) == truth[subset]).mean())


if __name__ == "__main__":
    main()
