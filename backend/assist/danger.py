"""Keyword danger check. Runs BEFORE any model call."""
# SYNTHETIC English placeholders. Native speakers must write am / om / ti lists.
KEYWORDS = ["knife", "gun", "kill", "locked in", "want to die"]


def is_danger(text: str) -> bool:
    lowered = text.casefold()
    return any(word in lowered for word in KEYWORDS)
