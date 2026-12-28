from flask import Blueprint
from app.models.volunteers import Volunteer
from app.notifications import Notice
from app.routes.helpers import register_crud

volunteers_bp = Blueprint("volunteers", __name__)

register_crud(volunteers_bp, Volunteer, "Volunteer application", {
    "name": {"type": "str", "max": 100, "required": True},
    "email": {"type": "email", "max": 100, "required": True},
    "phone": {"type": "str", "max": 15},
    "skills": {"type": "text", "max": 2000},
    "availability": {"type": "str", "max": 100},
    "notes": {"type": "text", "max": 2000},
}, actions=("list", "create", "delete"), public=("create",), order_by=Volunteer.id.desc(), echo=False, form=True,
   notify=Notice(
       subject="New volunteer application: {name}",
       intro="Someone has offered to volunteer.",
       fields=(("name", "Name"), ("email", "Email"), ("phone", "Phone"), ("availability", "Available"),
               ("skills", "Skills"), ("notes", "Notes")),
       admin_path="/admin/volunteers",
       reply_to="email",
       note="Press Reply to answer the volunteer.",
   ))
