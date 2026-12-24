from app.extensions import db, migrate, api  

# Explicitly import models so Alembic can see them
from .admin import AdminUser
from .contact import Contact
from .donations import Donations
from .gallery import Gallery
from .impact import Impact
from .partnership import Partnership
from .programs import Programs
from .school import School
from .testimonials import Testimonial
from .volunteers import Volunteer

__all__ = [
    "AdminUser",
    "Contact",
    "Donations",
    "Gallery",
    "Impact",
    "Partnership",
    "Programs",
    "School",
    "Testimonial",
    "Volunteer",
]
