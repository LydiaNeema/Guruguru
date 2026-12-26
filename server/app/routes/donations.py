from datetime import datetime, timezone

from flask import Blueprint
from app.models.donations import Donations
from app.routes.helpers import register_crud

donations_bp = Blueprint("donations", __name__)


def now_utc():
    return datetime.now(timezone.utc).replace(tzinfo=None)


register_crud(donations_bp, Donations, "Donation", {
    "donor_name": {"type": "str", "max": 100, "required": True},
    "donor_email": {"type": "email", "max": 100, "required": True},
    "amount": {"type": "float", "min": 1, "required": True},
    "type": {"type": "str", "max": 50, "required": True,
             "choices": ("one-time", "recurring")},
    "date": {"type": "datetime", "default": now_utc},
}, actions=("list", "create", "delete"), public=("create",), order_by=Donations.id.desc(), echo=False, form=True)
