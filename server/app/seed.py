"""Fill the database with starter content taken from the website.

Run from the server/ folder:   pipenv run python -m app.seed

Safe to run more than once: a record is only added if one with the same
name (or author) is not already there. Nothing is ever deleted or changed.
"""
from datetime import date, datetime, timezone

from app import create_app, db
from app.models.gallery import Gallery
from app.models.impact import Impact
from app.models.programs import Programs
from app.models.school import School
from app.models.testimonials import Testimonial

# TODO: replace with the school's real founding year before launch.
# (The database requires a number here, so this is a placeholder.)
SCHOOL_ESTABLISHED_YEAR = 2010

SCHOOL = {
    "name": "Guruguru Christian School",
    "address": "Guruguru Village, Kilifi County, Kenya",
    "established_year": SCHOOL_ESTABLISHED_YEAR,
    "description": (
        "Founded to give every child in Guruguru Village access to quality, "
        "compassionate education. We combine a strong academic program with "
        "nutrition support and community outreach so learners can thrive in "
        "school and life."
    ),
}

PROGRAMS = [
    {
        "name": "Academic Excellence",
        "description": (
            "Child-centered curriculum, trained teachers, after-school support "
            "and learning materials for all students."
        ),
    },
    {
        "name": "Meals & Nutrition",
        "description": (
            "Daily school meals and nutrition education so children can learn "
            "without hunger."
        ),
    },
    {
        "name": "Community Outreach",
        "description": (
            "Health camps, clean water projects, and parent engagement programs "
            "that strengthen families."
        ),
    },
]

TESTIMONIALS = [
    {
        "author": "Jane — Parent",
        "content": (
            "Before the school started providing meals, my child missed classes. "
            "Now she is top of her class and proud."
        ),
    },
    {
        "author": "Samuel — Student",
        "content": (
            "The scholarship allowed me to continue learning. "
            "I now dream of becoming a teacher."
        ),
    },
    {
        "author": "Mrs. Wanjiru — Teacher",
        "content": (
            "The community garden project has decreased hunger and taught "
            "practical skills to students."
        ),
    },
]

# Figures taken from the website's Home page. Please confirm they are accurate.
# `metric` is a stable key the website looks up; `description` is the label
# visitors see; `unit` is shown straight after the number ("1,000+", "90%").
IMPACT = [
    {"metric": "students_supported", "description": "Students supported", "value": 1000, "unit": "+"},
    {"metric": "new_classrooms", "description": "New classrooms (since 2021)", "value": 4, "unit": None},
    {"metric": "pass_rate", "description": "Pass rate / transition", "value": 90, "unit": "%"},
    {"metric": "community_projects", "description": "Community projects", "value": 4, "unit": "+"},
    {"metric": "monthly_meals", "description": "Monthly meals provided", "value": 120, "unit": None},
    {"metric": "active_volunteers", "description": "Active volunteers", "value": 6, "unit": "+"},
]

# Put your real photos in client/public/gallery/ and list them here, e.g.
#   {"url": "/gallery/assembly.jpg", "name": "Morning assembly", "caption": "Pupils at assembly"},
GALLERY = []


def add_if_missing(model, lookup, values):
    """Add a record unless one matching `lookup` already exists."""
    if model.query.filter_by(**lookup).first():
        return False
    db.session.add(model(**values))
    return True


def seed():
    added = {"schools": 0, "programs": 0, "testimonials": 0, "impact": 0, "gallery": 0}

    if add_if_missing(School, {"name": SCHOOL["name"]}, SCHOOL):
        added["schools"] += 1

    for program in PROGRAMS:
        if add_if_missing(Programs, {"name": program["name"]}, program):
            added["programs"] += 1

    for item in TESTIMONIALS:
        values = {**item, "date": date.today()}
        if add_if_missing(Testimonial, {"author": item["author"]}, values):
            added["testimonials"] += 1

    now = datetime.now(timezone.utc).replace(tzinfo=None)
    for item in IMPACT:
        if add_if_missing(Impact, {"metric": item["metric"]}, {**item, "date": now}):
            added["impact"] += 1

    for photo in GALLERY:
        if add_if_missing(Gallery, {"url": photo["url"]}, photo):
            added["gallery"] += 1

    db.session.commit()
    return added


if __name__ == "__main__":
    app = create_app()
    with app.app_context():
        result = seed()
    print("Seed complete. Added:", result)
