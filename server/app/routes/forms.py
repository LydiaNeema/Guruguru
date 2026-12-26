from flask import Blueprint, jsonify, request

from app import antispam

forms_bp = Blueprint("forms", __name__)


@forms_bp.route("/token", methods=["GET"])
def form_token():
    """Hands a signed, time-stamped token to a form that has just opened."""
    wait = antispam.token_limiter.hit(request.remote_addr or "unknown")
    if wait:
        return antispam._too_many("Too many requests from your connection. Please try again later.", wait)
    return jsonify({"token": antispam.issue_token()}), 200
