"""Tiny per-client rate limit. If the repo already has one, KEEP IT and delete this.
Uses Django's cache; the key is a salted hash, never the raw IP, and nothing is logged
except an event name by the caller.

Behind the host's /api proxy every request arrives from the proxy's address, so without
TRUST_PROXY=1 all users would share one limit. Set TRUST_PROXY=1 only when a trusted proxy
sets X-Forwarded-For (check your host's documentation). The limit is a safety net, not security."""
import hashlib
import os

from django.conf import settings
from django.core.cache import cache

LIMIT = 20       # requests
WINDOW = 60      # seconds


def _client_ip(request):
    ip = request.META.get("REMOTE_ADDR", "")
    if os.environ.get("TRUST_PROXY") == "1":
        forwarded = request.META.get("HTTP_X_FORWARDED_FOR", "")
        if forwarded:
            ip = forwarded.split(",")[0].strip()
    return ip


def rate_limited(request):
    key = "ai:" + hashlib.sha256((settings.SECRET_KEY + _client_ip(request)).encode()).hexdigest()[:24]
    if cache.add(key, 1, WINDOW):
        return False
    try:
        return cache.incr(key) > LIMIT
    except ValueError:
        cache.set(key, 1, WINDOW)
        return False
