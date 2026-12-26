"""Spam protection for the forms anyone can submit (contact, volunteer, ...).

Layers, cheapest first:
  1. a rate limit on how often one connection may try
  2. a hidden "honeypot" field that real people never fill in
  3. a signed form token the server hands out when the form opens: it proves
     the form was loaded, and that a human-plausible amount of time passed
  4. a limit on links in free text (the commonest kind of spam)
  5. a rate limit on how many submissions one connection may SAVE

The limits are generous on purpose: on Kenyan mobile networks many unrelated
visitors share one internet address, and we must not block them.
"""
import re
import time

from flask import current_app, jsonify, request
from itsdangerous import BadSignature, URLSafeSerializer

from app.security import RateLimiter

HONEYPOT_FIELD = "website"   # bots fill this in; the real form hides it
TOKEN_FIELD = "form_token"
MAX_LINKS = 2

_LINK_RE = re.compile(r"(https?://|www\.)", re.IGNORECASE)

attempts_limiter = RateLimiter(max_events=60, window_seconds=3600)   # any request to a form
saves_limiter = RateLimiter(max_events=10, window_seconds=3600)      # submissions actually saved
token_limiter = RateLimiter(max_events=120, window_seconds=3600)     # form-token requests


def reset():
    """Forget everything (used by the automated tests)."""
    attempts_limiter.clear()
    saves_limiter.clear()
    token_limiter.clear()


def _now():
    return time.time()


def enabled():
    return current_app.config.get("ANTISPAM_ENABLED", True)


def _serializer():
    return URLSafeSerializer(current_app.config["SECRET_KEY"], salt="form-token")


def issue_token():
    return _serializer().dumps({"t": int(_now())})


def _client_key(label):
    return f"{request.remote_addr or 'unknown'}|{label}"


def _too_many(message, wait):
    response = jsonify({"error": message, "code": "rate_limited"})
    response.status_code = 429
    response.headers["Retry-After"] = str(wait)
    return response


def _check_token(token):
    """Returns None if the token is fine, otherwise (code, message)."""
    unverified = ("form_token", "The form could not be verified. Please reload the page and try again.")
    if not isinstance(token, str) or not token:
        return unverified
    try:
        payload = _serializer().loads(token)
        issued_at = float(payload["t"])
    except (BadSignature, KeyError, TypeError, ValueError):
        return unverified

    age = _now() - issued_at
    if age > current_app.config["ANTISPAM_MAX_AGE_SECONDS"]:
        return ("form_token", "This form was open for too long. Please try again.")
    if age < current_app.config["ANTISPAM_MIN_SECONDS"]:
        return ("form_too_fast", "Please wait a moment and try again.")
    return None


def screen(label, data):
    """First checks on a form submission, before its contents are looked at.

    Returns a Flask response if the request must stop here, otherwise None.
    """
    if not enabled():
        return None

    wait = attempts_limiter.hit(_client_key(label))
    if wait:
        return _too_many("Too many requests from your connection. Please try again later.", wait)

    # A filled honeypot means a bot. Reply as if it worked, and save nothing,
    # so the bot has no clue it was caught.
    if str(data.get(HONEYPOT_FIELD, "")).strip():
        return jsonify({"id": 0, "message": f"{label} received."}), 201

    problem = _check_token(data.get(TOKEN_FIELD))
    if problem:
        code, message = problem
        return jsonify({"error": message, "code": code}), 400
    return None


def link_errors(clean, spec):
    """Field errors for free-text fields that contain too many links."""
    if not enabled():
        return {}
    errors = {}
    for field, rules in spec.items():
        value = clean.get(field)
        if rules.get("type") in ("str", "text") and isinstance(value, str):
            if len(_LINK_RE.findall(value)) > MAX_LINKS:
                errors[field] = f"Please include no more than {MAX_LINKS} links."
    return errors


def saves_blocked(label):
    """Seconds to wait before this connection may save another submission (0 = fine)."""
    if not enabled():
        return 0
    key = _client_key(label)
    return saves_limiter.retry_after(key)


def record_save(label):
    if enabled():
        saves_limiter.record(_client_key(label))


def too_many_saves(wait):
    return _too_many("You have sent several messages recently. Please try again later.", wait)
