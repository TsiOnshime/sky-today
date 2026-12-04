from rest_framework.decorators import api_view, throttle_classes
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from .danger import is_danger
from .schema import FALLBACK


@api_view(["POST"])
@throttle_classes([AnonRateThrottle])
def classify(request):
    """Contract: docs/CONTRACTS.md. Never log or store request.data."""
    data = request.data if isinstance(request.data, dict) else {}
    text = str(data.get("text", ""))[:500]
    if is_danger(text):
        return Response({**FALLBACK, "danger": True})
    # TODO (Meron): call Gemini, then validate with schema.validate()
    return Response(FALLBACK)
