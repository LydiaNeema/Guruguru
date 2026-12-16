"""Fill the database with starter content taken from the website.

Run from the server/ folder:   pipenv run python -m app.seed

Safe to run more than once: a record is only added if one with the same
name (or author) is not already there. Nothing is ever deleted or changed.
"""
from datetime import date

from app import create_app, db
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


def add_if_missing(model, lookup, values):
    """Add a record unless one matching `lookup` already exists."""
    if model.query.filter_by(**lookup).first():
        return False
    db.session.add(model(**values))
    return True


def seed():
    added = {"schools": 0, "programs": 0, "testimonials": 0}

    if add_if_missing(School, {"name": SCHOOL["name"]}, SCHOOL):
        added["schools"] += 1

    for program in PROGRAMS:
        if add_if_missing(Programs, {"name": program["name"]}, program):
            added["programs"] += 1

    for item in TESTIMONIALS:
        values = {**item, "date": date.today()}
        if add_if_missing(Testimonial, {"author": item["author"]}, values):
            added["testimonials"] += 1

    db.session.commit()
    return added


if __name__ == "__main__":
    app = create_app()
    with app.app_context():
        result = seed()
    print("Seed complete. Added:", result)
