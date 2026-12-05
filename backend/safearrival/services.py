import hashlib
import hmac
import os
import secrets
from datetime import timedelta

from django.db import transaction
from django.utils import timezone

from .models import Trip
from .sms import send_sms

GRACE = timedelta(minutes=int(os.getenv("SAFEARRIVAL_GRACE_MINUTES", "60")))  # after expected arrival
RETRY_DELAY = timedelta(minutes=2)
MAX_ATTEMPTS = 5
KEEP_FINISHED = timedelta(hours=24)  # so the app can still show "contacts were told"
DEFAULT_MESSAGE = "{name} asked us to let you know they haven't confirmed they got home safe. Could you check in on them?"


def new_token() -> str:
    return secrets.token_urlsafe(32)


def hash_token(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def token_matches(trip: Trip, token: str) -> bool:
    return bool(token) and hmac.compare_digest(trip.token_hash, hash_token(token))


def build_message(name: str) -> str:
    template = os.getenv("SAFEARRIVAL_MESSAGE") or DEFAULT_MESSAGE
    return template.replace("{name}", name)  # replace, not format: the name is user input


def create_trip(name, contacts, expected_arrival):
    token = new_token()
    trip = Trip.objects.create(
        token_hash=hash_token(token),
        name=name,
        contacts=contacts,
        expected_arrival=expected_arrival,
        alert_at=expected_arrival + GRACE,
    )
    return trip, token


def extend_trip(trip: Trip, minutes: int):
    trip.expected_arrival += timedelta(minutes=minutes)
    trip.alert_at += timedelta(minutes=minutes)
    trip.save(update_fields=["expected_arrival", "alert_at"])


def process_due(now=None) -> dict:
    """Text the contacts of every active trip whose alert time has passed.

    Safe to run from several workers at once: each row is locked and re-checked, so a trip that
    was cancelled, finished or extended in the meantime is skipped, and nobody is texted twice.
    A number is removed from the trip the moment it is texted, so a retry never repeats it."""
    now = now or timezone.now()
    result = {"alerted": 0, "retrying": 0, "failed": 0}
    due = list(Trip.objects.filter(status=Trip.ACTIVE, alert_at__lte=now).values_list("id", flat=True))
    for trip_id in due:
        with transaction.atomic():
            trip = (Trip.objects.select_for_update(skip_locked=True)
                    .filter(pk=trip_id, status=Trip.ACTIVE, alert_at__lte=now).first())
            if trip is None:
                continue
            body = build_message(trip.name)
            remaining = [phone for phone in trip.contacts if not send_sms(phone, body)]
            trip.contacts = remaining
            if not remaining:
                trip.status, trip.alerted_at = Trip.ALERTED, now
                result["alerted"] += 1
            else:
                trip.attempts += 1
                if trip.attempts >= MAX_ATTEMPTS:
                    trip.status, trip.contacts = Trip.FAILED, []
                    result["failed"] += 1
                else:
                    trip.alert_at = now + RETRY_DELAY
                    result["retrying"] += 1
            trip.save()
    return result


def purge(now=None) -> int:
    """Delete finished rows after a day, and any active row that is days overdue."""
    now = now or timezone.now()
    finished = Trip.objects.filter(status__in=[Trip.ALERTED, Trip.FAILED], alert_at__lt=now - KEEP_FINISHED)
    stale = Trip.objects.filter(status=Trip.ACTIVE, alert_at__lt=now - timedelta(days=7))
    return finished.delete()[0] + stale.delete()[0]