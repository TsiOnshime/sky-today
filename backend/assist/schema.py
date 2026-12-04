"""The only shape the model is allowed to return."""
NEEDS = {"medical", "legal", "safe_place", "talk", "not_sure"}
FORMS = {"physical", "sexual", "emotional", "economic", "harmful_practice", "trafficking", "online"}
URGENCY = {"low", "medium", "high"}
FALLBACK = {"danger": False, "needs": [], "forms": [], "urgency": "low", "fallback": True}


def validate(raw) -> dict:
    """Return a clean result, or FALLBACK if anything is unexpected."""
    try:
        if set(raw) != {"needs", "forms", "urgency"}:
            return dict(FALLBACK)
        if not (isinstance(raw["needs"], list) and isinstance(raw["forms"], list)):
            return dict(FALLBACK)
        if not (set(raw["needs"]) <= NEEDS and set(raw["forms"]) <= FORMS):
            return dict(FALLBACK)
        if raw["urgency"] not in URGENCY or not raw["needs"]:
            return dict(FALLBACK)
    except TypeError:
        return dict(FALLBACK)
    return {"danger": False, **raw, "fallback": False}
