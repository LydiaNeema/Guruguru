from flask import Blueprint
from app.models.school import School
from app.routes.helpers import register_crud

school_bp = Blueprint("school", __name__)

register_crud(school_bp, School, "School", {
    "name": {"type": "str", "max": 100, "required": True},
    "address": {"type": "str", "max": 200, "required": True},
    "established_year": {"type": "int", "min": 1800, "required": True},
    "description": {"type": "text"},
})
