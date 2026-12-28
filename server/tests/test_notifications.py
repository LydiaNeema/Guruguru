"""Email alerts to the school's staff when visitors submit forms."""
import email
import logging
import smtplib

import pytest

from app import antispam, notifications
from app.notifications import build_message, mail_settings

CONTACT = {"name": "Amina", "email": "amina@example.com", "phone": "0712345678",
           "subject": "A visit", "message": "Hello,\nmay I visit the school next week?"}
VOLUNTEER = {"name": "Juma", "email": "juma@example.com", "skills": "Teaching maths", "availability": "Saturdays"}
PARTNER = {"org_name": "Kilifi NGO", "contact_email": "ngo@example.org", "message": "We would like to help."}
DONATION = {"donor_name": "Zawadi", "donor_email": "z@example.com", "amount": 500, "type": "one-time"}


class FakeSMTP:
    """Stands in for a real mail server and records what it is asked to do."""
    instances = []
    fail_with = None
    ssl_class = False

    def __init__(self, host, port, timeout=None, context=None):
        self.host, self.port, self.calls, self.sent = host, port, [], []
        self.is_ssl = type(self).ssl_class
        FakeSMTP.instances.append(self)

    def __enter__(self):
        return self

    def __exit__(self, *exc):
        return False

    def starttls(self, context=None):
        self.calls.append("starttls")

    def login(self, user, password):
        self.calls.append(("login", user, password))

    def send_message(self, msg):
        if FakeSMTP.fail_with:
            raise FakeSMTP.fail_with
        self.sent.append(msg)


class FakeSMTPSSL(FakeSMTP):
    ssl_class = True


@pytest.fixture()
def mail(app, monkeypatch):
    FakeSMTP.instances, FakeSMTP.fail_with = [], None
    monkeypatch.setattr(smtplib, "SMTP", FakeSMTP)
    monkeypatch.setattr(smtplib, "SMTP_SSL", FakeSMTPSSL)
    notifications.notify_limiter.clear()
    app.config.update(MAIL_SERVER="smtp.example.test", MAIL_PORT=587, MAIL_USE_TLS=True, MAIL_USE_SSL=False,
                      MAIL_USERNAME="alerts@example.test", MAIL_PASSWORD="s3cret-app-password",
                      MAIL_SENDER="alerts@example.test", NOTIFY_EMAILS=["office@school.test", "head@school.test"],
                      SITE_URL="https://school.test", MAIL_ASYNC=False)

    class Mail:
        @property
        def sent(self):
            return [m for i in FakeSMTP.instances for m in i.sent]
    return Mail()


class TestAlertContent:
    def test_a_contact_message_alerts_the_staff(self, client, mail):
        assert client.post("/contact", json=CONTACT).status_code == 201
        assert len(mail.sent) == 1
        msg = mail.sent[0]
        assert msg["Subject"] == "New message from Amina"
        assert msg["From"] == "alerts@example.test"
        assert msg["To"] == "office@school.test, head@school.test"
        assert msg["Reply-To"] == "amina@example.com"          # Reply goes to the visitor
        body = msg.get_content()
        for expected in ("Name: Amina", "Email: amina@example.com", "Phone: 0712345678", "Subject: A visit",
                         "may I visit the school next week?", "East Africa Time",
                         "https://school.test/admin/messages"):
            assert expected in body

    def test_the_alert_never_leaks_internal_fields(self, client, mail):
        client.post("/contact", json={**CONTACT, "form_token": "SECRET-TOKEN", "website": ""})
        body = mail.sent[0].as_string()
        assert "SECRET-TOKEN" not in body and "form_token" not in body

    def test_a_volunteer_application(self, client, mail):
        client.post("/volunteers", json=VOLUNTEER)
        msg = mail.sent[0]
        assert msg["Subject"] == "New volunteer application: Juma" and msg["Reply-To"] == "juma@example.com"
        assert "Teaching maths" in msg.get_content() and "/admin/volunteers" in msg.get_content()

    def test_a_partnership_enquiry(self, client, mail):
        client.post("/partnerships", json=PARTNER)
        msg = mail.sent[0]
        assert msg["Subject"] == "New partnership enquiry: Kilifi NGO" and msg["Reply-To"] == "ngo@example.org"
        assert "/admin/partnerships" in msg.get_content()

    def test_a_donation_pledge_reminds_staff_to_send_payment_instructions(self, client, mail):
        client.post("/donations", json=DONATION)
        msg = mail.sent[0]
        assert msg["Subject"] == "New donation pledge: KES 500 (one-time) from Zawadi"
        body = msg.get_content()
        assert "Amount: KES 500" in body and "PLEDGE" in body and "payment instructions" in body
        assert msg["Reply-To"] == "z@example.com"

    def test_amounts_with_cents_read_the_same_in_subject_and_body(self, client, mail):
        client.post("/donations", json={**DONATION, "amount": 1500.5})
        assert "KES 1,500.50" in mail.sent[0]["Subject"] and "Amount: KES 1,500.50" in mail.sent[0].get_content()

    def test_alerts_go_to_the_staff_never_to_the_visitor(self, client, mail):
        client.post("/contact", json=CONTACT)
        assert "amina@example.com" not in mail.sent[0]["To"]


class TestSubmissionsAreNeverLost:
    def test_works_exactly_as_before_when_email_is_not_set_up(self, client, app, mail):
        app.config["MAIL_SERVER"] = ""
        res = client.post("/contact", json=CONTACT)
        assert res.status_code == 201 and mail.sent == []

    @pytest.mark.parametrize("missing", ["MAIL_SENDER", "NOTIFY_EMAILS"])
    def test_incomplete_settings_send_nothing_but_still_save(self, client, app, mail, missing):
        app.config[missing] = [] if missing == "NOTIFY_EMAILS" else ""
        app.config["MAIL_USERNAME"] = ""
        assert client.post("/contact", json=CONTACT).status_code == 201 and mail.sent == []

    def test_a_broken_mail_server_does_not_lose_the_message(self, client, mail, caplog):
        FakeSMTP.fail_with = smtplib.SMTPAuthenticationError(535, b"Username and Password not accepted")
        with caplog.at_level(logging.ERROR, logger="guruguru.mail"):
            res = client.post("/contact", json=CONTACT)
        assert res.status_code == 201
        assert "Could not send notification email" in caplog.text
        assert "s3cret-app-password" not in caplog.text            # the password is never logged

    def test_the_message_is_in_the_admin_area_even_if_email_failed(self, client, mail, auth_headers):
        FakeSMTP.fail_with = OSError("network unreachable")
        client.post("/contact", json=CONTACT)
        rows = client.get("/contact", headers=auth_headers).get_json()
        assert len(rows) == 1 and rows[0]["name"] == "Amina"

    def test_sending_in_the_background_works_too(self, client, app, mail):
        app.config["MAIL_ASYNC"] = True
        assert client.post("/contact", json=CONTACT).status_code == 201
        notifications.wait_for_pending()
        assert len(mail.sent) == 1


class TestNoAlertForNonSubmissions:
    def test_invalid_submissions_send_nothing(self, client, mail):
        assert client.post("/contact", json={"name": "A", "email": "nope", "message": "x"}).status_code == 400
        assert mail.sent == []

    def test_admins_editing_content_send_nothing(self, client, mail, auth_headers):
        client.post("/programs", json={"name": "Meals"}, headers=auth_headers)
        assert mail.sent == []

    def test_a_caught_bot_sends_nothing(self, client, app, mail, monkeypatch):
        app.config["ANTISPAM_ENABLED"] = True
        antispam.reset()
        res = client.post("/contact", json={**CONTACT, "website": "http://spam.example"})
        antispam.reset()
        assert res.status_code == 201 and mail.sent == []

    def test_only_a_properly_screened_submission_sends_one(self, client, app, mail, monkeypatch):
        app.config["ANTISPAM_ENABLED"] = True
        antispam.reset()
        clock = {"now": 5_000_000.0}
        monkeypatch.setattr(antispam, "_now", lambda: clock["now"])
        token = client.get("/forms/token").get_json()["token"]
        clock["now"] += 3
        assert client.post("/contact", json={**CONTACT, "form_token": token}).status_code == 201
        antispam.reset()
        assert len(mail.sent) == 1


class TestSafetyNet:
    def test_at_most_30_alerts_an_hour_but_every_message_is_still_saved(self, client, mail, auth_headers):
        for n in range(33):
            assert client.post("/contact", json={**CONTACT, "email": f"p{n}@example.com"}).status_code == 201
        assert len(mail.sent) == 30
        assert len(client.get("/contact", headers=auth_headers).get_json()) == 33


class TestMailServerSettings:
    def test_starttls_and_login_on_port_587(self, client, mail):
        client.post("/contact", json=CONTACT)
        server = FakeSMTP.instances[0]
        assert (server.host, server.port) == ("smtp.example.test", 587)
        assert server.calls == ["starttls", ("login", "alerts@example.test", "s3cret-app-password")]

    def test_ssl_mode_uses_the_ssl_connection_and_skips_starttls(self, client, app, mail):
        app.config.update(MAIL_USE_SSL=True, MAIL_USE_TLS=False, MAIL_PORT=465)
        client.post("/contact", json=CONTACT)
        server = FakeSMTP.instances[0]
        assert server.is_ssl and server.port == 465 and "starttls" not in server.calls

    def test_no_login_when_the_server_needs_none(self, client, app, mail):
        app.config.update(MAIL_USERNAME="", MAIL_PASSWORD="", MAIL_SENDER="alerts@example.test", MAIL_USE_TLS=False)
        client.post("/contact", json=CONTACT)
        assert FakeSMTP.instances[0].calls == []

    def test_invalid_recipient_addresses_are_ignored(self, app, mail):
        app.config["NOTIFY_EMAILS"] = ["good@school.test", "not an address", "a@b.com,evil@x.com"]
        assert mail_settings(app.config)["recipients"] == ["good@school.test"]


class TestHeaderInjection:
    @pytest.mark.parametrize("field", ["name", "subject", "phone"])
    def test_one_line_fields_refuse_line_breaks(self, client, mail, field):
        evil = "Amina\r\nBcc: evil@example.com"
        res = client.post("/contact", json={**CONTACT, field: evil})
        assert res.status_code == 400 and field in res.get_json()["errors"]
        assert mail.sent == []

    def test_messages_may_still_have_line_breaks(self, client, mail):
        assert client.post("/contact", json={**CONTACT, "message": "Line one\nLine two"}).status_code == 201

    def test_a_subject_line_can_never_carry_a_second_header(self, app, mail):
        # Defence in depth: even if a bad value got this far, the subject stays on one line.
        msg = build_message(mail_settings(app.config), "Hello\r\nBcc: evil@example.com", "Body")
        parsed = email.message_from_string(msg.as_string())
        assert parsed["Bcc"] is None and "\n" not in parsed["Subject"]

    @pytest.mark.parametrize("bad", ["a@b.com, evil@x.com", "a@b.com\r\nBcc: x@y.com", "<a@b.com>", "", None, "no-at-sign"])
    def test_reply_to_only_accepts_one_clean_address(self, app, mail, bad):
        msg = build_message(mail_settings(app.config), "Subject", "Body", reply_to=bad)
        assert msg["Reply-To"] is None

    def test_a_clean_address_is_used_as_reply_to(self, app, mail):
        msg = build_message(mail_settings(app.config), "Subject", "Body", reply_to="first.last+tag@sub.example.co.ke")
        assert msg["Reply-To"] == "first.last+tag@sub.example.co.ke"

    def test_forms_reject_addresses_that_smuggle_a_second_one(self, client, mail):
        assert client.post("/contact", json={**CONTACT, "email": "x@y.com,evil@z.com"}).status_code == 400
        assert client.post("/contact", json={**CONTACT, "email": "a@b"}).status_code == 400
        assert client.post("/contact", json={**CONTACT, "email": "first.last+tag@sub.example.co.ke"}).status_code == 201


class TestTestEmailCommand:
    def run(self, app):
        return app.test_cli_runner().invoke(args=["send-test-email"])

    def test_sends_a_test_message(self, app, mail):
        res = self.run(app)
        assert res.exit_code == 0, res.output
        assert "office@school.test" in res.output and "head@school.test" in res.output
        assert mail.sent[0]["Subject"] == "Test email from the Guruguru website"

    def test_explains_what_is_missing(self, app, mail):
        app.config.update(MAIL_SERVER="", NOTIFY_EMAILS=[])
        res = self.run(app)
        assert res.exit_code != 0
        assert "MAIL_SERVER is empty" in res.output and "NOTIFY_EMAILS" in res.output

    def test_wrong_password_gets_a_helpful_hint_and_never_prints_the_password(self, app, mail):
        FakeSMTP.fail_with = smtplib.SMTPAuthenticationError(535, b"bad credentials")
        res = self.run(app)
        assert res.exit_code != 0 and "App Password" in res.output
        assert "s3cret-app-password" not in res.output

    def test_unreachable_server_is_explained(self, app, mail):
        FakeSMTP.fail_with = ConnectionRefusedError("refused")
        res = self.run(app)
        assert res.exit_code != 0 and "Could not send the email" in res.output
