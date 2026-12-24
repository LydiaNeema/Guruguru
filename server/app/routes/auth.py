from flask import Blueprint, current_app, jsonify, request
from flask_jwt_extended import create_access_token, get_jwt_identity, jwt_required
from werkzeug.security import check_password_hash, generate_password_hash

from app import db
from app.models.admin import AdminUser
from app.routes.helpers import get_json_object
from app.security import address_throttle, login_throttle

auth_bp = Blueprint("auth", __name__)

# Checked when the email is unknown, so "no such user" takes as long as
# "wrong password" and an attacker cannot tell the two apart by timing.
_DUMMY_HASH = generate_password_hash("not-a-real-password")


@auth_bp.route("/login", methods=["POST"])
def login():
    data = get_json_object()
    if data is None:
        return jsonify({"error": "Request body must be a JSON object."}), 400

    email = data.get("email")
    password = data.get("password")
    if not isinstance(email, str) or not email.strip() or not isinstance(password, str) or not password:
        return jsonify({"error": "Email and password are required."}), 400
    email = email.strip().lower()

    address = request.remote_addr or "unknown"
    pair_key = f"{address}|{email}"
    wait = max(login_throttle.seconds_blocked(pair_key), address_throttle.seconds_blocked(address))
    if wait:
        minutes = max(1, round(wait / 60))
        response = jsonify({"error": f"Too many failed attempts. Please try again in {minutes} minute(s)."})
        response.status_code = 429
        response.headers["Retry-After"] = str(wait)
        return response

    user = AdminUser.query.filter_by(email=email).first()
    if user is not None:
        valid = user.check_password(password)
    else:
        check_password_hash(_DUMMY_HASH, password)
        valid = False

    if not valid:
        login_throttle.record_failure(pair_key)
        address_throttle.record_failure(address)
        # Same message for "unknown email" and "wrong password" on purpose
        return jsonify({"error": "Invalid email or password."}), 401

    login_throttle.reset(pair_key)
    token = create_access_token(identity=str(user.id))
    lifetime = current_app.config["JWT_ACCESS_TOKEN_EXPIRES"]
    return jsonify({
        "access_token": token,
        "token_type": "Bearer",
        "expires_in": int(lifetime.total_seconds()),
        "user": user.to_dict(),
    }), 200


@auth_bp.route("/me", methods=["GET"])
@jwt_required()
def me():
    user = db.session.get(AdminUser, int(get_jwt_identity()))
    if user is None:
        return jsonify({"error": "Your session is not valid. Please log in again."}), 401
    return jsonify(user.to_dict()), 200
