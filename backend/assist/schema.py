"""The only shape allowed to leave the server."""
NEEDS = {"medical", "legal", "safe_place", "talk", "not_sure"}
FORMS = {"physical", "sexual", "emotional", "economic", "harmful_practice", "trafficking", "online"}
URGENCY = {"low", "medium", "high"}
FALLBACK = {"danger": False, "needs": [], "forms": [], "urgency": "low", "fallback": True}
DANGER = {"danger": True, "needs": [], "forms": [], "urgency": "high", "fallback": False}


def validate(raw) -> dict:
    """Return a clean result, or FALLBACK if anything is unexpected."""
    if not isinstance(raw, dict):
        return dict(FALLBACK)
    # A danger flag wins even if the rest of the reply is malformed.
    if raw.get("danger") is True:
        return dict(DANGER)
    if set(raw) != {"danger", "needs", "forms", "urgency"} or raw["danger"] is not False:
        return dict(FALLBACK)
    needs, forms, urgency = raw["needs"], raw["forms"], raw["urgency"]
    if not all(isinstance(items, list) and all(isinstance(i, str) for i in items) for items in (needs, forms)):
        return dict(FALLBACK)
    if not needs or not set(needs) <= NEEDS or not set(forms) <= FORMS:
        return dict(FALLBACK)
    if not isinstance(urgency, str) or urgency not in URGENCY:
        return dict(FALLBACK)
    return {"danger": False, "needs": list(dict.fromkeys(needs)), "forms": list(dict.fromkeys(forms)),
            "urgency": urgency, "fallback": False}
