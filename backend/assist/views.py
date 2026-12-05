import logging

from rest_framework.decorators import api_view, throttle_classes
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle

from .danger import is_danger
from .gemini import classify_with_model
from .schema import DANGER, FALLBACK

log = logging.getLogger("assist")


class AssistThrottle(AnonRateThrottle):
    def throttle_failure(self):
        log.warning("assist_rate_limited")  # event name only
        return super().throttle_failure()


@api_view(["POST"])
@throttle_classes([AssistThrottle])
def classify(request):
    """Contract: docs/CONTRACTS.md. Never log or store request.data."""
    try:
        text = request.data.get("text")
        if not isinstance(text, str) or not text.strip():
            return Response(dict(FALLBACK))
        text = text[:500]
        if is_danger(text):
            return Response(dict(DANGER))
        return Response(classify_with_model(text))
    except Exception:  # no error page may echo what she typed
        return Response(dict(FALLBACK))
