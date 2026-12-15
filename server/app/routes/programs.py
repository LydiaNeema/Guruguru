from flask import Blueprint, request, jsonify
from app import db
from app.models.programs import Programs

programs_bp = Blueprint("programs", __name__)


def validate_program(data, partial=False):
    """Return a dict of field errors. An empty dict means the data is valid."""
    errors = {}

    # On create, name is required. On update (partial), only check it if sent.
    if not partial or "name" in data:
        name = data.get("name")
        if not isinstance(name, str) or not name.strip():
            errors["name"] = "Name is required."
        elif len(name.strip()) > 100:
            errors["name"] = "Name must be 100 characters or fewer."

    if data.get("description") is not None and not isinstance(data["description"], str):
        errors["description"] = "Description must be text."

    image_url = data.get("image_url")
    if image_url is not None and (not isinstance(image_url, str) or len(image_url) > 255):
        errors["image_url"] = "Image URL must be text of 255 characters or fewer."

    return errors


@programs_bp.route("/", methods=["GET"])
def list_programs():
    programs = Programs.query.order_by(Programs.id).all()
    return jsonify([p.to_dict() for p in programs]), 200


@programs_bp.route("/<int:program_id>", methods=["GET"])
def get_program(program_id):
    program = db.session.get(Programs, program_id)
    if program is None:
        return jsonify({"error": "Program not found"}), 404
    return jsonify(program.to_dict()), 200


@programs_bp.route("/", methods=["POST"])
def create_program():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Request body must be a JSON object."}), 400

    errors = validate_program(data)
    if errors:
        return jsonify({"errors": errors}), 400

    program = Programs(
        name=data["name"].strip(),
        description=data.get("description"),
        image_url=data.get("image_url"),
    )
    db.session.add(program)
    db.session.commit()
    return jsonify(program.to_dict()), 201


@programs_bp.route("/<int:program_id>", methods=["PUT"])
def update_program(program_id):
    program = db.session.get(Programs, program_id)
    if program is None:
        return jsonify({"error": "Program not found"}), 404

    data = request.get_json(silent=True)
    if not isinstance(data, dict) or not data:
        return jsonify({"error": "Send a JSON object with the fields to update."}), 400

    errors = validate_program(data, partial=True)
    if errors:
        return jsonify({"errors": errors}), 400

    if "name" in data:
        program.name = data["name"].strip()
    if "description" in data:
        program.description = data["description"]
    if "image_url" in data:
        program.image_url = data["image_url"]

    db.session.commit()
    return jsonify(program.to_dict()), 200


@programs_bp.route("/<int:program_id>", methods=["DELETE"])
def delete_program(program_id):
    program = db.session.get(Programs, program_id)
    if program is None:
        return jsonify({"error": "Program not found"}), 404

    db.session.delete(program)
    db.session.commit()
    return "", 204
