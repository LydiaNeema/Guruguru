from flask import Blueprint
from app.models.programs import Programs
from app.routes.helpers import register_crud

programs_bp = Blueprint("programs", __name__)

# Same shape as every other resource: anyone can read, only admins can change.
register_crud(programs_bp, Programs, "Program", {
    "name": {"type": "str", "max": 100, "required": True},
    "description": {"type": "text"},
    "image_url": {"type": "str", "max": 255},
})
