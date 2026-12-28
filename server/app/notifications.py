"""Emails the school's staff when a visitor submits a form.

Set up with environment variables in server/.env (see .env.example).
If MAIL_SERVER is empty nothing is sent and the website works as before.

Rules this module follows:
  * the visitor's submission is ALWAYS saved first; a failed email never loses it
  * emails go to the school's own staff only (NOTIFY_EMAILS), never to the visitor
  * plain text only, and visitor-supplied text is never placed in a header
    unchecked (no header injection)
"""
import logging
import re
import smtplib
import ssl
import threading
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from email.message import EmailMessage
from email.utils import format_datetime

from flask import current_app

from app.security import RateLimiter
from app.validators import EMAIL_RE

logger = logging.getLogger("guruguru.mail")

# At most this many alert emails per hour in total (a safety net for the mail account).
notify_limiter = RateLimiter(max_events=30, window_seconds=3600)

KENYA_TIME = timezone(timedelta(hours=3))  # East Africa Time (Kenya has no daylight saving)

_pending = []  # background sends in progress (the tests wait for these)


@dataclass(frozen=True)
class Notice:
    """How to describe one kind of submission in an email."""
    subject: str                 # e.g. "New message from {name}"
    intro: str                   # first line of the email
    fields: tuple                # (("name", "Name"), ("email", "Email"), ...) in display order
    admin_path: str              # where to look at it in the admin area
    reply_to: str = None         # which field holds the visitor's email address
    note: str = None             # an extra line of guidance for staff
    prepare: object = None       # optional function to tidy values before display


# ------------------------------------------------------------------ settings
def mail_settings(config):
    return {
        "server": (config.get("MAIL_SERVER") or "").strip(),
        "port": int(config.get("MAIL_PORT") or 587),
        "use_tls": bool(config.get("MAIL_USE_TLS")),
        "use_ssl": bool(config.get("MAIL_USE_SSL")),
        "username": config.get("MAIL_USERNAME") or "",
        "password": config.get("MAIL_PASSWORD") or "",
        "sender": (config.get("MAIL_SENDER") or config.get("MAIL_USERNAME") or "").strip(),
        "recipients": [e for e in (config.get("NOTIFY_EMAILS") or []) if EMAIL_RE.match(e)],
        "site_url": (config.get("SITE_URL") or "").rstrip("/"),
    }


def is_configured(settings):
    return bool(settings["server"] and settings["sender"] and settings["recipients"])


# ------------------------------------------------------------------ building
def _one_line(text, limit=200):
    """Headers must be a single line: newlines would let a visitor add headers."""
    return re.sub(r"[\r\n]+", " ", str(text)).strip()[:limit]


def build_message(settings, subject, body, reply_to=None):
    msg = EmailMessage()
    msg["Subject"] = _one_line(subject)
    msg["From"] = settings["sender"]
    msg["To"] = ", ".join(settings["recipients"])
    msg["Date"] = format_datetime(datetime.now(timezone.utc))
    # Replies go to the visitor, but only if it is one clean address.
    if reply_to and EMAIL_RE.match(str(reply_to).strip()):
        msg["Reply-To"] = str(reply_to).strip()
    msg.set_content(body)
    return msg


def describe(notice, clean, settings):
    """Returns (subject, body, reply_to) for one submission."""
    values = notice.prepare(dict(clean)) if notice.prepare else dict(clean)
    try:
        subject = notice.subject.format(**values)
    except (KeyError, ValueError, IndexError):
        subject = notice.intro

    lines = [notice.intro, ""]
    long_blocks = []
    for field, label in notice.fields:
        value = values.get(field)
        if value in (None, ""):
            continue
        text = str(value)
        if "\n" in text or len(text) > 80:
            long_blocks.append((label, text))
        else:
            lines.append(f"{label}: {text}")
    for label, text in long_blocks:
        lines += ["", f"{label}:", text]
    if notice.note:
        lines += ["", notice.note]
    lines += ["", f"Received: {datetime.now(KENYA_TIME).strftime('%d %b %Y, %H:%M')} (East Africa Time)"]
    if settings["site_url"]:
        lines.append(f"See it in the admin area: {settings['site_url']}{notice.admin_path}")

    return subject, "\n".join(lines), clean.get(notice.reply_to) if notice.reply_to else None


# ------------------------------------------------------------------ sending
def _deliver(settings, msg):
    """Talks to the mail server. Raises if anything goes wrong."""
    if settings["use_ssl"]:
        server = smtplib.SMTP_SSL(settings["server"], settings["port"], timeout=15,
                                  context=ssl.create_default_context())
    else:
        server = smtplib.SMTP(settings["server"], settings["port"], timeout=15)
    with server:
        if settings["use_tls"] and not settings["use_ssl"]:
            server.starttls(context=ssl.create_default_context())
        if settings["username"]:
            server.login(settings["username"], settings["password"])
        server.send_message(msg)


def _safe_deliver(settings, msg):
    try:
        _deliver(settings, msg)
        logger.info("Notification email sent: %s", msg["Subject"])
    except Exception as exc:  # never let a mail problem disturb the website
        # The error text never includes the password, only what the server said.
        logger.error("Could not send notification email (%s): %s", type(exc).__name__, exc)


def send_email(config, subject, body, reply_to=None, wait=None):
    """Send one email to the staff. Returns True if it was handed off.

    wait=True sends now and raises on failure (used by the test command).
    By default it sends in the background when MAIL_ASYNC is on.
    """
    settings = mail_settings(config)
    if not is_configured(settings):
        return False
    msg = build_message(settings, subject, body, reply_to)
    if wait or not config.get("MAIL_ASYNC", True):
        if wait:
            _deliver(settings, msg)
        else:
            _safe_deliver(settings, msg)
        return True
    thread = threading.Thread(target=_safe_deliver, args=(settings, msg), daemon=True)
    _pending.append(thread)
    thread.start()
    return True


def wait_for_pending(timeout=5):
    """Wait for background sends to finish (used by the automated tests)."""
    while _pending:
        _pending.pop().join(timeout)


def notify_submission(notice, label, clean):
    """Called after a visitor's submission has been saved."""
    try:
        config = current_app.config
        settings = mail_settings(config)
        if not is_configured(settings):
            logger.info("%s saved; email alerts are not set up (see .env.example).", label)
            return
        if notify_limiter.hit("all"):
            logger.warning("%s saved; no alert sent because the hourly email limit was reached.", label)
            return
        subject, body, reply_to = describe(notice, clean, settings)
        send_email(config, subject, body, reply_to)
    except Exception:
        logger.exception("Could not prepare the alert for a new %s", label)
