"""Login protection: slow down password guessing, and give clear JSON errors."""
import time
from collections import defaultdict, deque

from flask import jsonify


class LoginThrottle:
    """Remembers recent failed logins and blocks further tries for a while.

    NOTE: the memory lives inside one running server process. That is fine for
    a small site; if the backend ever runs as several processes, move this
    to a shared store such as Redis.
    """

    def __init__(self, max_attempts=5, window_seconds=15 * 60):
        self.max_attempts = max_attempts
        self.window = window_seconds
        self._failures = defaultdict(deque)

    def _recent(self, key):
        now = time.monotonic()
        attempts = self._failures[key]
        while attempts and now - attempts[0] > self.window:
            attempts.popleft()
        return attempts

    def seconds_blocked(self, key):
        """0 if the caller may try again, otherwise how many seconds to wait."""
        attempts = self._recent(key)
        if len(attempts) < self.max_attempts:
            return 0
        return max(1, int(self.window - (time.monotonic() - attempts[0])))

    def record_failure(self, key):
        self._recent(key).append(time.monotonic())

    def reset(self, key):
        self._failures.pop(key, None)

    def clear(self):
        self._failures.clear()


# One shared instance: 5 wrong passwords for the same email+address in 15 minutes
# blocks that pair; 20 failures from one address blocks that address.
login_throttle = LoginThrottle(max_attempts=5, window_seconds=15 * 60)
address_throttle = LoginThrottle(max_attempts=20, window_seconds=15 * 60)


def register_jwt_handlers(jwt):
    """Make login problems come back as JSON the website can show."""

    @jwt.unauthorized_loader
    def missing_token(reason):
        return jsonify({"error": "Please log in to do that."}), 401

    @jwt.invalid_token_loader
    def invalid_token(reason):
        return jsonify({"error": "Your session is not valid. Please log in again."}), 401

    @jwt.expired_token_loader
    def expired_token(header, payload):
        return jsonify({"error": "Your session has expired. Please log in again."}), 401


class RateLimiter:
    """Allows at most `max_events` per `window_seconds` for each key.

    Used to stop one connection flooding a public form. Like the login
    throttle, it remembers inside one running server process.
    """

    def __init__(self, max_events, window_seconds):
        self.max_events = max_events
        self.window = window_seconds
        self._events = defaultdict(deque)

    def _recent(self, key):
        now = time.monotonic()
        events = self._events[key]
        while events and now - events[0] > self.window:
            events.popleft()
        return events

    def retry_after(self, key):
        """0 if another event is allowed, otherwise how many seconds to wait."""
        events = self._recent(key)
        if len(events) < self.max_events:
            return 0
        return max(1, int(self.window - (time.monotonic() - events[0])))

    def record(self, key):
        self._recent(key).append(time.monotonic())

    def hit(self, key):
        """Count one event. Returns 0 if allowed, else the seconds to wait."""
        wait = self.retry_after(key)
        if not wait:
            self.record(key)
        return wait

    def clear(self):
        self._events.clear()
