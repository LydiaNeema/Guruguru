"""Command-line tools for managing admin accounts.

    pipenv run flask --app wsgi create-admin
    pipenv run flask --app wsgi reset-admin-password

Both ask for the password at a hidden prompt, so it never appears on screen,
in your shell history, or in the code.
"""
import re
import smtplib

import click

from app import db, notifications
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

    @app.cli.command("send-test-email")
    def send_test_email():
        """Send a test email to NOTIFY_EMAILS, to check the email settings work."""
        settings = notifications.mail_settings(app.config)
        missing = []
        if not settings["server"]:
            missing.append("MAIL_SERVER is empty")
        if not settings["sender"]:
            missing.append("MAIL_SENDER (or MAIL_USERNAME) is empty")
        if not settings["recipients"]:
            missing.append("NOTIFY_EMAILS has no valid address")
        if missing:
            raise click.ClickException("Email alerts are not set up yet: " + "; ".join(missing) + ". See .env.example.")

        body = (
            "This is a test email from the Guruguru Christian School website.\n\n"
            "If you can read it, email alerts are working: you will get an email like this "
            "whenever someone sends a message, volunteers, asks to partner or pledges a donation."
        )
        try:
            notifications.send_email(app.config, "Test email from the Guruguru website", body, wait=True)
        except smtplib.SMTPAuthenticationError:
            raise click.ClickException(
                "The mail server refused the username or password. For Gmail you must use an "
                "App Password (not your normal password). Check MAIL_USERNAME and MAIL_PASSWORD."
            )
        except (smtplib.SMTPException, OSError) as exc:
            raise click.ClickException(
                f"Could not send the email ({type(exc).__name__}: {exc}). "
                "Check MAIL_SERVER, MAIL_PORT and the TLS/SSL settings."
            )
        click.echo("Test email sent to: " + ", ".join(settings["recipients"]))
        click.echo("Check the inbox (and the spam folder).")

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
