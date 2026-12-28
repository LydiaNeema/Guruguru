"""Shared helpers so every resource does validation and CRUD the same way."""
from datetime import date, datetime, timezone

from flask import jsonify, request
from flask_jwt_extended import jwt_required
from sqlalchemy.exc import IntegrityError

from app import antispam, db, notifications
from app.validators import CONTROL_CHARS_RE, EMAIL_RE



def get_json_object():
    """Return the request's JSON body if it is an object, otherwise None."""
    data = request.get_json(silent=True)
    return data if isinstance(data, dict) else None


def _convert(kind, value, rules):
    """Check one value and convert it to its Python type.

    Returns (converted_value, None) or (None, error_message).
    """
    if kind in ("str", "text", "email"):
        if not isinstance(value, str):
            return None, "Must be text."
        value = value.strip()
        max_len = rules.get("max")
        if max_len and len(value) > max_len:
            return None, f"Must be {max_len} characters or fewer."
        # One-line fields (names, phone numbers, subjects...) never contain line breaks
        # or other control characters. Only "text" fields (messages) may.
        if kind != "text" and CONTROL_CHARS_RE.search(value):
            return None, "Must not contain line breaks."
        if kind == "email" and not EMAIL_RE.match(value):
            return None, "Must be a valid email address."
        if "choices" in rules and value not in rules["choices"]:
            return None, "Must be one of: " + ", ".join(rules["choices"]) + "."
        return value, None

    if kind in ("int", "float"):
        if isinstance(value, bool) or not isinstance(value, (int, float)):
            return None, "Must be a number."
        if kind == "int":
            if isinstance(value, float) and not value.is_integer():
                return None, "Must be a whole number."
            value = int(value)
        else:
            value = float(value)
        if "min" in rules and value < rules["min"]:
            return None, f"Must be at least {rules['min']}."
        return value, None

    if kind in ("date", "datetime"):
        example = "2026-12-15" if kind == "date" else "2026-12-15T09:30:00"
        if not isinstance(value, str):
            return None, f"Must be an ISO date string, e.g. {example}."
        try:
            parsed = date.fromisoformat(value) if kind == "date" else datetime.fromisoformat(value)
        except ValueError:
            return None, f"Must be a valid ISO date, e.g. {example}."
        if kind == "datetime" and parsed.tzinfo is not None:
            parsed = parsed.astimezone(timezone.utc).replace(tzinfo=None)
        return parsed, None

    return None, "Has an unsupported type."


def validate_fields(data, spec, partial=False):
    """Validate `data` against `spec`.

    Only fields named in `spec` are ever kept, so a client can't sneak in
    values like `id` or `created_at`. Returns (clean_values, errors).
    """
    clean, errors = {}, {}
    for field, rules in spec.items():
        required = rules.get("required", False)

        if field not in data:
            if partial:
                continue
            if "default" in rules:
                clean[field] = rules["default"]()
            elif required:
                errors[field] = "This field is required."
            continue

        value = data[field]
        if value is None or (isinstance(value, str) and not value.strip()):
            if required:
                errors[field] = "This field is required."
            else:
                clean[field] = None
            continue

        converted, problem = _convert(rules["type"], value, rules)
        if problem:
            errors[field] = problem
        else:
            clean[field] = converted
    return clean, errors


def register_crud(bp, model, label, spec,
                  actions=("list", "get", "create", "update", "delete"),
                  public=("list", "get"), order_by=None, echo=True, form=False, notify=None):
    """Attach list / get / create / update / delete routes to a blueprint.

    actions -- which routes to create.
    public  -- which of those anyone may use. Every OTHER action requires an
               admin login (a valid token in the Authorization header).
               Website content: public=("list", "get") so visitors can read it.
               Visitor forms:   public=("create",) so visitors can submit but
               only admins can read what was submitted.
    echo    -- if False, POST answers with a short thank-you instead of
               sending the submitted record back.
    form    -- True for forms that anonymous visitors submit: turns on the
               spam checks in app/antispam.py (honeypot, form token, link
               limit, rate limits).
    notify  -- for forms: a notifications.Notice describing the alert email
               sent to the school's staff after a submission is saved.
    """

    def error(message, status):
        return jsonify({"error": message}), status

    def commit_or_conflict():
        try:
            db.session.commit()
        except IntegrityError:
            db.session.rollback()
            return error("A matching record already exists.", 409)
        return None

    def list_items():
        ordering = order_by if order_by is not None else model.id
        items = model.query.order_by(ordering).all()
        return jsonify([item.to_dict() for item in items]), 200

    def get_item(item_id):
        item = db.session.get(model, item_id)
        if item is None:
            return error(f"{label} not found.", 404)
        return jsonify(item.to_dict()), 200

    def create_item():
        data = get_json_object()
        if data is None:
            return error("Request body must be a JSON object.", 400)

        if form:
            stopped = antispam.screen(label, data)
            if stopped is not None:
                return stopped

        clean, errors = validate_fields(data, spec)
        if form:
            errors.update(antispam.link_errors(clean, spec))
        if errors:
            return jsonify({"errors": errors}), 400

        if form:
            wait = antispam.saves_blocked(label)
            if wait:
                return antispam.too_many_saves(wait)

        item = model(**clean)
        db.session.add(item)
        conflict = commit_or_conflict()
        if conflict:
            return conflict
        if form:
            antispam.record_save(label)
            if notify:
                notifications.notify_submission(notify, label, clean)
        if echo:
            return jsonify(item.to_dict()), 201
        return jsonify({"id": item.id, "message": f"{label} received."}), 201

    def update_item(item_id):
        item = db.session.get(model, item_id)
        if item is None:
            return error(f"{label} not found.", 404)
        data = get_json_object()
        if not data:
            return error("Send a JSON object with the fields to update.", 400)
        clean, errors = validate_fields(data, spec, partial=True)
        if errors:
            return jsonify({"errors": errors}), 400
        if not clean:
            return error("No valid fields to update.", 400)

        for field, value in clean.items():
            setattr(item, field, value)
        conflict = commit_or_conflict()
        if conflict:
            return conflict
        return jsonify(item.to_dict()), 200

    def delete_item(item_id):
        item = db.session.get(model, item_id)
        if item is None:
            return error(f"{label} not found.", 404)
        db.session.delete(item)
        db.session.commit()
        return "", 204

    def guarded(action, view):
        """Anyone may call public actions; the rest need a valid admin token."""
        return view if action in public else jwt_required()(view)

    if "list" in actions:
        bp.add_url_rule("/", "list", guarded("list", list_items), methods=["GET"])
    if "create" in actions:
        bp.add_url_rule("/", "create", guarded("create", create_item), methods=["POST"])
    if "get" in actions:
        bp.add_url_rule("/<int:item_id>", "get", guarded("get", get_item), methods=["GET"])
    if "update" in actions:
        bp.add_url_rule("/<int:item_id>", "update", guarded("update", update_item), methods=["PUT"])
    if "delete" in actions:
        bp.add_url_rule("/<int:item_id>", "delete", guarded("delete", delete_item), methods=["DELETE"])
