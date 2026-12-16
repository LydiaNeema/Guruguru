from flask import Blueprint
from app.models.impact import Impact
from app.routes.helpers import register_crud

impact_bp = Blueprint("impact", __name__)

register_crud(impact_bp, Impact, "Impact record", {
    "description": {"type": "str", "max": 255, "required": True},
    "metric": {"type": "str", "max": 100, "required": True},
    "value": {"type": "float", "required": True},
    "unit": {"type": "str", "max": 20},
    "date": {"type": "datetime", "required": True},
}, order_by=Impact.id)
