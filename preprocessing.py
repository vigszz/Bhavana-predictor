"""Keep inference aligned with Bhavana's fitted English tokenizer."""
import re

MAX_LENGTH = 50
APOSTROPHES = str.maketrans({"’": "'", "‘": "'", "ʼ": "'"})
CONTRACTION = re.compile(r"\b(?:i'm|i've|[a-z]+n't|you've|we've|they've|you're|they're)\b")


def normalize(text, tokenizer):
    def replace(match):
        word = match.group()
        compact = word.replace("'", "")
        if word in tokenizer.word_index:
            return word
        index = tokenizer.word_index.get(compact)
        if index and (not tokenizer.num_words or index < tokenizer.num_words):
            return compact
        return word

    return CONTRACTION.sub(replace, text.lower().translate(APOSTROPHES))


def prepare(text, tokenizer):
    tokens = tokenizer.texts_to_sequences([normalize(text, tokenizer)])[0]
    window = tokens[:MAX_LENGTH]
    unknown = window.count(tokenizer.word_index[tokenizer.oov_token])
    if unknown == len(window):
        raise ValueError("Please enter a sentence with recognizable English words.")
    return window, unknown, len(tokens) > MAX_LENGTH
