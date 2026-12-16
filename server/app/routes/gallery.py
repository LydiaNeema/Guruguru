from flask import Blueprint
from app.models.gallery import Gallery
from app.routes.helpers import register_crud

gallery_bp = Blueprint("gallery", __name__)

register_crud(gallery_bp, Gallery, "Gallery item", {
    "url": {"type": "str", "max": 255, "required": True},
    "name": {"type": "str", "max": 100, "required": True},
    "caption": {"type": "text"},
}, order_by=Gallery.id.desc())
