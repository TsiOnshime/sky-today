"""Contract: docs/safe-arrival-contract.md. Never log or store request.data.

No accounts: the app gets a secret `token` when the trip is created and sends it back in the
X-Trip-Token header. A wrong token and an unknown trip look the same (404)."""
import re
from datetime import timedelta

from django.db import transaction
from django.utils import timezone
from rest_framework import serializers
from rest_framework.decorators import api_view, throttle_classes
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle

from . import services
from .models import Trip
from .sms import is_configured as sms_configured

PHONE_RE = re.compile(r"^\+[1-9]\d{7,14}$")  # E.164
NAME_RE = re.compile(r"^[\w '\-]+$")          # no ":" "/" "." so a name cannot carry a link
MAX_CONTACTS = 5
MAX_AHEAD = timedelta(hours=24)


class CreateThrottle(AnonRateThrottle):
    scope = "safearrival_create"


class TripThrottle(AnonRateThrottle):
    scope = "safearrival"


class CreateSerializer(serializers.Serializer):
    name = serializers.RegexField(NAME_RE, max_length=40)
    expected_arrival = serializers.DateTimeField()
    contacts = serializers.ListField(child=serializers.RegexField(PHONE_RE), min_length=1, max_length=MAX_CONTACTS)


class ExtendSerializer(serializers.Serializer):
    minutes = serializers.IntegerField(min_value=5, max_value=120)


def _status(trip):
    return {"status": trip.status, "expected_arrival": trip.expected_arrival, "alert_at": trip.alert_at}


def _not_found():
    return Response({"error": "not_found"}, status=404)


def _own_trip(request, pk, lock=False):
    """The trip, only if the caller holds its token."""
    query = Trip.objects.select_for_update() if lock else Trip.objects
    try:
        trip = query.filter(pk=pk).first()
    except Exception:  # malformed id
        return None
    if trip is None or not services.token_matches(trip, request.headers.get("X-Trip-Token", "")):
        return None
    return trip


@api_view(["POST"])
@throttle_classes([CreateThrottle])
def create(request):
    if not sms_configured():
        # Say so. Never let her believe she is protected when no text can be sent.
        return Response({"error": "unavailable"}, status=503)
    serializer = CreateSerializer(data=request.data)
    if not serializer.is_valid():
        return Response({"error": "invalid", "fields": sorted(serializer.errors)}, status=400)
    data = serializer.validated_data
    now = timezone.now()
    if not now < data["expected_arrival"] <= now + MAX_AHEAD:
        return Response({"error": "invalid", "fields": ["expected_arrival"]}, status=400)
    trip, token = services.create_trip(
        data["name"].strip(), list(dict.fromkeys(data["contacts"])), data["expected_arrival"])
    return Response({"id": str(trip.id), "token": token, **_status(trip)}, status=201)


@api_view(["GET"])
@throttle_classes([TripThrottle])
def detail(request, pk):
    trip = _own_trip(request, pk)
    return Response(_status(trip)) if trip else _not_found()


def _close(request, pk):
    """Delete the trip, contacts included."""
    with transaction.atomic():
        trip = _own_trip(request, pk, lock=True)
        if trip is None:
            return _not_found()
        trip.delete()
    return Response({"status": "closed"})


@api_view(["POST"])
@throttle_classes([TripThrottle])
def arrived(request, pk):
    """"I got home safe." Also fine after an alert has gone out."""
    return _close(request, pk)


@api_view(["POST"])
@throttle_classes([TripThrottle])
def cancel(request, pk):
    return _close(request, pk)


@api_view(["POST"])
@throttle_classes([TripThrottle])
def extend(request, pk):
    serializer = ExtendSerializer(data=request.data)
    if not serializer.is_valid():
        return Response({"error": "invalid", "fields": sorted(serializer.errors)}, status=400)
    with transaction.atomic():
        trip = _own_trip(request, pk, lock=True)
        if trip is None:
            return _not_found()
        if trip.status != Trip.ACTIVE:
            return Response({"error": "not_active"}, status=409)
        minutes = serializer.validated_data["minutes"]
        if trip.expected_arrival + timedelta(minutes=minutes) > timezone.now() + MAX_AHEAD:
            return Response({"error": "invalid", "fields": ["minutes"]}, status=400)
        services.extend_trip(trip, minutes)
    return Response(_status(trip))