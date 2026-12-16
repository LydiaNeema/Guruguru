from flask import Blueprint
from app.models.testimonials import Testimonial
from app.routes.helpers import register_crud

testimonials_bp = Blueprint("testimonials", __name__)

register_crud(testimonials_bp, Testimonial, "Testimonial", {
    "author": {"type": "str", "max": 100, "required": True},
    "content": {"type": "text", "required": True},
    "date": {"type": "date", "required": True},
}, order_by=Testimonial.date.desc())
