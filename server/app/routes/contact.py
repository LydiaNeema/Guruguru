from flask import Blueprint
from app.models.contact import Contact
from app.routes.helpers import register_crud

contact_bp = Blueprint("contact", __name__)

register_crud(contact_bp, Contact, "Message", {
    "name": {"type": "str", "max": 100, "required": True},
    "email": {"type": "email", "max": 100, "required": True},
    "subject": {"type": "str", "max": 150},
    "message": {"type": "text", "max": 5000, "required": True},
    "phone": {"type": "str", "max": 20},
}, actions=("list", "create", "delete"), public=("create",), order_by=Contact.id.desc(), echo=False, form=True)
