"""Command-line tools for managing admin accounts.

    pipenv run flask --app wsgi create-admin
    pipenv run flask --app wsgi reset-admin-password

Both ask for the password at a hidden prompt, so it never appears on screen,
in your shell history, or in the code.
"""
import re

import click

from app import db
from app.models.admin import AdminUser

MIN_PASSWORD_LENGTH = 10
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def _check_password(password):
    if len(password) < MIN_PASSWORD_LENGTH:
        raise click.ClickException(f"Password must be at least {MIN_PASSWORD_LENGTH} characters long.")


def register_cli(app):
    @app.cli.command("create-admin")
    @click.option("--email", prompt="Admin email")
    @click.option("--password", prompt=True, hide_input=True, confirmation_prompt=True)
    def create_admin(email, password):
        """Create a new admin who can log in to the website's admin area."""
        email = email.strip().lower()
        if not EMAIL_RE.match(email):
            raise click.ClickException("That does not look like a valid email address.")
        _check_password(password)
        if AdminUser.query.filter_by(email=email).first():
            raise click.ClickException("An admin with that email already exists. Use reset-admin-password instead.")

        user = AdminUser(email=email)
        user.set_password(password)
        db.session.add(user)
        db.session.commit()
        click.echo(f"Admin created: {email}")

    @app.cli.command("reset-admin-password")
    @click.option("--email", prompt="Admin email")
    @click.option("--password", prompt="New password", hide_input=True, confirmation_prompt=True)
    def reset_admin_password(email, password):
        """Set a new password for an existing admin."""
        user = AdminUser.query.filter_by(email=email.strip().lower()).first()
        if user is None:
            raise click.ClickException("No admin with that email.")
        _check_password(password)
        user.set_password(password)
        db.session.commit()
        click.echo(f"Password updated for {user.email}")
