import uuid

from django.db import models


class Trip(models.Model):
    """A safe-arrival timer. Holds the least data that can do the job:
    no account, no origin/destination, no start time, no names of contacts.
    Contact numbers are removed as soon as they are texted, and the row is
    deleted when she checks in or cancels. See docs/safe-arrival-contract.md."""

    ACTIVE, ALERTED, FAILED = "active", "alerted", "failed"
    STATUSES = [(ACTIVE, "active"), (ALERTED, "alerted"), (FAILED, "failed")]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    token_hash = models.CharField(max_length=64)   # sha256 of the secret the app keeps; the secret is never stored
    name = models.CharField(max_length=40)         # what contacts see: "check in on <name>"
    contacts = models.JSONField(default=list)      # E.164 numbers still to be texted; emptied once sent
    expected_arrival = models.DateTimeField()
    alert_at = models.DateTimeField(db_index=True) # expected_arrival + grace (+ any extension)
    status = models.CharField(max_length=10, choices=STATUSES, default=ACTIVE)
    attempts = models.PositiveSmallIntegerField(default=0)
    alerted_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)