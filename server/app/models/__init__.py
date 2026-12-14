from app.extensions import db, migrate, api  

# Explicitly import models so Alembic can see them
from .contact import Contact
from .donations import Donations
from .gallery import Gallery
from .impact import Impact
from .partnership import Partnership
from .programs import Programs
from .school import School
from .testimonials import Testimonials
from .volunteers import Volunteers

__all__ = [
    "Contact",
    "Donations",
    "Gallery",
    "Impact",
    "Partnership",
    "Programs",
    "School",
    "Testimonials",
    "Volunteers",
]
