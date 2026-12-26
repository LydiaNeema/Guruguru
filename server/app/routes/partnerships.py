from flask import Blueprint
from app.models.partnership import Partnership
from app.routes.helpers import register_crud

partnerships_bp = Blueprint("partnerships", __name__)

register_crud(partnerships_bp, Partnership, "Partnership enquiry", {
    "org_name": {"type": "str", "max": 100, "required": True},
    "contact_email": {"type": "email", "max": 100, "required": True},
    "message": {"type": "text", "max": 5000},
}, actions=("list", "create", "delete"), public=("create",), order_by=Partnership.id.desc(), echo=False, form=True)
