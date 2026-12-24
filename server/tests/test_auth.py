from datetime import timedelta

import pytest
from flask_jwt_extended import create_access_token

from app import create_app, db
from app.cli import MIN_PASSWORD_LENGTH
from app.config import TestingConfig
from app.models.admin import AdminUser
from tests.conftest import ADMIN_EMAIL, ADMIN_PASSWORD


def login(client, email=ADMIN_EMAIL, password=ADMIN_PASSWORD):
    return client.post("/auth/login", json={"email": email, "password": password})


class TestLogin:
    def test_success_returns_token_and_user(self, client, admin):
        res = login(client)
        body = res.get_json()
        assert res.status_code == 200
        assert body["token_type"] == "Bearer"
        assert body["access_token"]
        assert body["expires_in"] == 8 * 3600
        assert body["user"]["email"] == ADMIN_EMAIL

    def test_response_never_contains_the_password_hash(self, client, admin):
        assert "password" not in login(client).get_data(as_text=True).lower().replace("password_", "x")

    def test_email_is_case_and_space_insensitive(self, client, admin):
        assert login(client, email="  ADMIN@Example.COM ").status_code == 200

    def test_wrong_password_is_rejected(self, client, admin):
        res = login(client, password="wrong-password")
        assert res.status_code == 401
        assert res.get_json()["error"] == "Invalid email or password."

    def test_unknown_email_gets_the_same_answer_as_wrong_password(self, client, admin):
        wrong_pw = login(client, password="nope-nope-nope").get_json()
        unknown = login(client, email="nobody@example.com").get_json()
        assert wrong_pw == unknown  # an attacker cannot tell which emails exist

    @pytest.mark.parametrize("payload", [{}, {"email": "a@b.co"}, {"password": "x"}, {"email": "", "password": ""},
                                         {"email": 5, "password": ["x"]}])
    def test_missing_or_bad_fields_are_400(self, client, admin, payload):
        assert client.post("/auth/login", json=payload).status_code == 400

    def test_non_json_body_is_400(self, client, admin):
        res = client.post("/auth/login", data="hello", headers={"Content-Type": "text/plain"})
        assert res.status_code == 400

    def test_password_is_stored_as_a_hash(self, app, admin):
        stored = AdminUser.query.first().password_hash
        assert stored != ADMIN_PASSWORD and ADMIN_PASSWORD not in stored


class TestBruteForceProtection:
    def test_blocks_after_five_wrong_passwords(self, client, admin):
        for _ in range(5):
            assert login(client, password="wrong-password").status_code == 401
        res = login(client, password="wrong-password")
        assert res.status_code == 429
        assert int(res.headers["Retry-After"]) > 0
        assert "Too many failed attempts" in res.get_json()["error"]

    def test_even_the_right_password_is_refused_while_blocked(self, client, admin):
        for _ in range(5):
            login(client, password="wrong-password")
        assert login(client).status_code == 429

    def test_a_good_login_clears_earlier_failures(self, client, admin):
        for _ in range(4):
            login(client, password="wrong-password")
        assert login(client).status_code == 200
        for _ in range(4):
            assert login(client, password="wrong-password").status_code == 401  # counter started over

    def test_one_address_trying_many_emails_is_blocked(self, client, admin):
        for i in range(20):
            login(client, email=f"user{i}@example.com", password="whatever-123")
        assert login(client, email="another@example.com", password="whatever-123").status_code == 429


class TestSession:
    def test_me_needs_a_token(self, client, admin):
        res = client.get("/auth/me")
        assert res.status_code == 401
        assert res.get_json()["error"] == "Please log in to do that."

    def test_me_with_a_token(self, client, auth_headers):
        res = client.get("/auth/me", headers=auth_headers)
        assert res.status_code == 200 and res.get_json()["email"] == ADMIN_EMAIL

    def test_garbage_token_is_rejected(self, client, admin):
        res = client.get("/auth/me", headers={"Authorization": "Bearer not.a.real.token"})
        assert res.status_code == 401
        assert "not valid" in res.get_json()["error"]

    def test_token_signed_with_another_key_is_rejected(self, client, admin):
        import time
        import jwt as pyjwt
        now = int(time.time())
        forged = pyjwt.encode(
            {"sub": str(admin.id), "iat": now, "nbf": now, "exp": now + 3600, "jti": "x", "type": "access", "fresh": False},
            "a-completely-different-secret-key-0123456789", algorithm="HS256")
        res = client.get("/auth/me", headers={"Authorization": f"Bearer {forged}"})
        assert res.status_code == 401

    def test_expired_token_is_rejected(self, app, client, admin):
        expired = create_access_token(identity=str(admin.id), expires_delta=timedelta(seconds=-1))
        res = client.get("/auth/me", headers={"Authorization": f"Bearer {expired}"})
        assert res.status_code == 401 and "expired" in res.get_json()["error"]

    def test_token_for_a_deleted_admin_is_rejected(self, client, auth_headers, admin):
        db.session.delete(admin)
        db.session.commit()
        assert client.get("/auth/me", headers=auth_headers).status_code == 401


class TestStartupChecks:
    @pytest.mark.parametrize("key", ["SECRET_KEY", "JWT_SECRET_KEY"])
    @pytest.mark.parametrize("value", [None, "", "too-short"])
    def test_refuses_to_start_with_missing_or_weak_secrets(self, key, value):
        class Broken(TestingConfig):
            pass
        setattr(Broken, key, value)
        with pytest.raises(RuntimeError, match=key):
            create_app(Broken)


class TestAdminCommands:
    def run(self, app, args, answers):
        return app.test_cli_runner().invoke(args=args, input=answers)

    def test_create_admin(self, app):
        res = self.run(app, ["create-admin"], "New@Example.com\nlong-enough-pw-1\nlong-enough-pw-1\n")
        assert res.exit_code == 0, res.output
        user = AdminUser.query.filter_by(email="new@example.com").first()
        assert user and user.check_password("long-enough-pw-1")
        assert "long-enough-pw-1" not in res.output  # the password is never echoed

    def test_create_admin_rejects_a_short_password(self, app):
        res = self.run(app, ["create-admin"], "a@example.com\nshort\nshort\n")
        assert res.exit_code != 0 and str(MIN_PASSWORD_LENGTH) in res.output
        assert AdminUser.query.count() == 0

    def test_create_admin_rejects_a_bad_email(self, app):
        res = self.run(app, ["create-admin"], "not-an-email\nlong-enough-pw-1\nlong-enough-pw-1\n")
        assert res.exit_code != 0 and AdminUser.query.count() == 0

    def test_create_admin_rejects_a_duplicate(self, app, admin):
        res = self.run(app, ["create-admin"], f"{ADMIN_EMAIL}\nlong-enough-pw-1\nlong-enough-pw-1\n")
        assert res.exit_code != 0 and "already exists" in res.output

    def test_reset_password(self, app, admin):
        res = self.run(app, ["reset-admin-password"], f"{ADMIN_EMAIL}\nbrand-new-pass-9\nbrand-new-pass-9\n")
        assert res.exit_code == 0, res.output
        db.session.refresh(admin)
        assert admin.check_password("brand-new-pass-9") and not admin.check_password(ADMIN_PASSWORD)

    def test_reset_password_for_unknown_admin(self, app):
        res = self.run(app, ["reset-admin-password"], "ghost@example.com\nbrand-new-pass-9\nbrand-new-pass-9\n")
        assert res.exit_code != 0 and "No admin" in res.output
