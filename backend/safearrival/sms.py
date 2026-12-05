"""SMS sending behind one function, so the provider can be swapped.

SMS_BACKEND=console  logs an event name only (development; counts as configured only when DEBUG=1)
SMS_BACKEND=twilio   needs TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_FROM

Check that your provider really delivers to the countries your users and contacts are in
before relying on this. Never log the number or the text: event names only."""
import base64
import logging
import os
import urllib.parse
import urllib.request

from django.conf import settings

log = logging.getLogger("safearrival")


def _backend():
    return os.getenv("SMS_BACKEND", "console")


def is_configured() -> bool:
    """False means the feature must not be offered: she would think she is protected."""
    backend = _backend()
    if backend == "console":
        return bool(settings.DEBUG)
    if backend == "twilio":
        return all(os.getenv(k) for k in ("TWILIO_ACCOUNT_SID", "TWILIO_AUTH_TOKEN", "TWILIO_FROM"))
    return False


def send_sms(to: str, body: str) -> bool:
    """True only if the provider accepted the message."""
    backend = _backend()
    if backend == "console":
        log.info("sms_console_sent")
        return True
    if backend == "twilio":
        return _send_twilio(to, body)
    log.warning("sms_backend_unknown")
    return False


def _send_twilio(to: str, body: str) -> bool:
    sid, token, sender = (os.getenv(k, "") for k in ("TWILIO_ACCOUNT_SID", "TWILIO_AUTH_TOKEN", "TWILIO_FROM"))
    url = f"https://api.twilio.com/2010-04-01/Accounts/{sid}/Messages.json"
    data = urllib.parse.urlencode({"To": to, "From": sender, "Body": body}).encode()
    request = urllib.request.Request(url, data=data, method="POST")
    credentials = base64.b64encode(f"{sid}:{token}".encode()).decode()
    request.add_header("Authorization", f"Basic {credentials}")
    try:
        with urllib.request.urlopen(request, timeout=10) as response:
            ok = 200 <= response.status < 300
    except Exception:  # never include the exception text: it can contain the number
        ok = False
    log.info("sms_sent" if ok else "sms_failed")
    return ok