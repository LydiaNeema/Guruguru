"""Small checks shared by the forms and the email code."""
import re

# Line breaks, tabs and other invisible control characters
CONTROL_CHARS_RE = re.compile(r"[\x00-\x1f\x7f]")

# One plain address: letters, digits and . _ % + - before the @, a proper domain after it.
# Deliberately strict: no spaces, commas, quotes or angle brackets, so a visitor
# cannot smuggle a second address or extra email headers into a reply.
EMAIL_RE = re.compile(r"^[A-Za-z0-9._%+\-]+@[A-Za-z0-9\-]+(\.[A-Za-z0-9\-]+)*\.[A-Za-z]{2,}$")
