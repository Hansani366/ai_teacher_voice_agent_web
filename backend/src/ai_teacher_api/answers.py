"""Quiz answer checks (FR-027, ISD-007): the backend decides, the LLM only explains."""

import re

# Spoken answers come from speech-to-text, so contractions and full forms must match
_CONTRACTIONS = {
    "don't": "do not", "doesn't": "does not", "didn't": "did not",
    "isn't": "is not", "aren't": "are not", "wasn't": "was not", "weren't": "were not",
    "can't": "cannot", "can not": "cannot", "won't": "will not", "mustn't": "must not",
    "shouldn't": "should not", "i'm": "i am", "you're": "you are", "he's": "he is",
    "she's": "she is", "it's": "it is", "we're": "we are", "they're": "they are",
    "i'll": "i will", "you'll": "you will", "he'll": "he will", "she'll": "she will",
    "we'll": "we will", "they'll": "they will",
}


def normalize(text: str) -> str:
    text = text.lower().replace("’", "'").strip()
    for short, full in _CONTRACTIONS.items():
        text = re.sub(rf"\b{re.escape(short)}(?![\w'])", full, text)
    text = re.sub(r"[^\w\s']", " ", text)  # drop punctuation, keep letters in any script
    return re.sub(r"\s+", " ", text).strip()


def is_correct(answer: str, accepted: list[str]) -> bool:
    given = normalize(answer)
    return bool(given) and any(given == normalize(a) for a in accepted)
