from flask import Blueprint
from app.models.contact import Contact
from app.notifications import Notice
from app.routes.helpers import register_crud

contact_bp = Blueprint("contact", __name__)

register_crud(contact_bp, Contact, "Message", {
    "name": {"type": "str", "max": 100, "required": True},
    "email": {"type": "email", "max": 100, "required": True},
    "subject": {"type": "str", "max": 150},
    "message": {"type": "text", "max": 5000, "required": True},
    "phone": {"type": "str", "max": 20},
}, actions=("list", "create", "delete"), public=("create",), order_by=Contact.id.desc(), echo=False, form=True,
   notify=Notice(
       subject="New message from {name}",
       intro="New message from the website contact form.",
       fields=(("name", "Name"), ("email", "Email"), ("phone", "Phone"), ("subject", "Subject"), ("message", "Message")),
       admin_path="/admin/messages",
       reply_to="email",
       note="Press Reply to answer the visitor.",
   ))
