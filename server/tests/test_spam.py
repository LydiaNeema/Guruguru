"""Spam protection on the forms anyone can submit."""
import pytest
from itsdangerous import URLSafeSerializer

from app import antispam, security
from app.models.contact import Contact
from app.models.volunteers import Volunteer

CONTACT = {"name": "Amina", "email": "amina@example.com", "message": "Hello, may I visit the school?"}

FORMS = {
    "/contact": CONTACT,
    "/volunteers": {"name": "Juma", "email": "juma@example.com"},
    "/partnerships": {"org_name": "Kilifi NGO", "contact_email": "ngo@example.org"},
    "/donations": {"donor_name": "Zawadi", "donor_email": "z@example.com", "amount": 500, "type": "one-time"},
}


@pytest.fixture()
def clock(app, monkeypatch):
    """Switches the spam checks on and gives the test a clock it controls."""
    app.config["ANTISPAM_ENABLED"] = True
    antispam.reset()
    state = {"now": 1_000_000.0}
    monkeypatch.setattr(antispam, "_now", lambda: state["now"])
    yield state
    antispam.reset()


def get_token(client):
    return client.get("/forms/token").get_json()["token"]


def send(client, url, payload, token="auto", extra=None, **kwargs):
    body = dict(payload)
    if token == "auto":
        token = get_token(client)
    if token is not None:
        body["form_token"] = token
    body.update(extra or {})
    return client.post(url, json=body, **kwargs)


class TestFormToken:
    def test_token_is_handed_out(self, client, clock):
        res = client.get("/forms/token")
        assert res.status_code == 200 and len(res.get_json()["token"]) > 10

    def test_submission_without_a_token_is_refused(self, client, clock):
        res = client.post("/contact", json=CONTACT)
        assert res.status_code == 400 and res.get_json()["code"] == "form_token"
        assert Contact.query.count() == 0

    @pytest.mark.parametrize("bad", ["", "garbage", "a.b.c", 12345, None])
    def test_garbage_tokens_are_refused(self, client, clock, bad):
        res = send(client, "/contact", CONTACT, token=bad)
        assert res.status_code == 400 and res.get_json()["code"] == "form_token"

    def test_tampered_token_is_refused(self, client, clock):
        token = get_token(client)
        tampered = token[:-1] + ("A" if token[-1] != "A" else "B")
        clock["now"] += 5
        assert send(client, "/contact", CONTACT, token=tampered).get_json()["code"] == "form_token"

    def test_token_made_with_another_secret_is_refused(self, client, clock):
        forged = URLSafeSerializer("some-other-secret-key-0123456789abcdef", salt="form-token").dumps({"t": 1_000_000})
        clock["now"] += 5
        assert send(client, "/contact", CONTACT, token=forged).get_json()["code"] == "form_token"

    def test_submitting_instantly_is_refused_but_waiting_works(self, client, clock):
        token = get_token(client)
        fast = send(client, "/contact", CONTACT, token=token)
        assert fast.status_code == 400 and fast.get_json()["code"] == "form_too_fast"
        assert Contact.query.count() == 0
        clock["now"] += 3
        assert send(client, "/contact", CONTACT, token=token).status_code == 201   # the same token, a few seconds later
        assert Contact.query.count() == 1

    def test_a_form_left_open_for_hours_must_be_reloaded(self, client, clock):
        token = get_token(client)
        clock["now"] += 4 * 3600 + 1
        res = send(client, "/contact", CONTACT, token=token)
        assert res.status_code == 400 and res.get_json()["code"] == "form_token"
        assert "too long" in res.get_json()["error"]

    @pytest.mark.parametrize("url,payload", FORMS.items())
    def test_every_public_form_needs_and_accepts_the_token(self, client, clock, url, payload):
        assert client.post(url, json=payload).status_code == 400
        token = get_token(client)
        clock["now"] += 3
        assert send(client, url, payload, token=token).status_code == 201


class TestHoneypot:
    def test_a_filled_trap_field_looks_like_success_but_saves_nothing(self, client, clock):
        token = get_token(client)
        clock["now"] += 3
        res = send(client, "/contact", CONTACT, token=token, extra={"website": "http://buy-pills.example"})
        assert res.status_code == 201 and res.get_json()["id"] == 0   # the bot is told it worked
        assert Contact.query.count() == 0

    def test_the_trap_works_even_without_a_token(self, client, clock):
        res = client.post("/volunteers", json={**FORMS["/volunteers"], "website": "spam"})
        assert res.status_code == 201 and Volunteer.query.count() == 0

    def test_a_blank_trap_field_is_fine(self, client, clock):
        token = get_token(client)
        clock["now"] += 3
        assert send(client, "/contact", CONTACT, token=token, extra={"website": ""}).status_code == 201


class TestRateLimits:
    def submit(self, client, clock, n, **kwargs):
        clock["now"] += 3
        payload = {**CONTACT, "email": f"person{n}@example.com"}
        return send(client, "/contact", payload, **kwargs)

    def test_one_connection_can_save_ten_then_is_slowed_down(self, client, clock):
        token = get_token(client)
        clock["now"] += 3
        for n in range(10):
            assert send(client, "/contact", {**CONTACT, "email": f"p{n}@example.com"}, token=token).status_code == 201
        res = send(client, "/contact", CONTACT, token=token)
        assert res.status_code == 429 and int(res.headers["Retry-After"]) > 0
        assert "Please try again later" in res.get_json()["error"]
        assert Contact.query.count() == 10

    def test_another_connection_is_not_affected(self, client, clock):
        token = get_token(client)
        clock["now"] += 3
        for n in range(10):
            send(client, "/contact", {**CONTACT, "email": f"p{n}@example.com"}, token=token)
        other = send(client, "/contact", CONTACT, token=token, environ_overrides={"REMOTE_ADDR": "10.9.8.7"})
        assert other.status_code == 201

    def test_each_form_has_its_own_allowance(self, client, clock):
        token = get_token(client)
        clock["now"] += 3
        for n in range(10):
            send(client, "/contact", {**CONTACT, "email": f"p{n}@example.com"}, token=token)
        assert send(client, "/volunteers", FORMS["/volunteers"], token=token).status_code == 201

    def test_mistakes_while_filling_in_do_not_use_up_the_allowance(self, client, clock):
        token = get_token(client)
        clock["now"] += 3
        for _ in range(8):
            assert send(client, "/contact", {**CONTACT, "email": "not-an-email"}, token=token).status_code == 400
        assert send(client, "/contact", CONTACT, token=token).status_code == 201

    def test_endless_junk_attempts_are_cut_off(self, client, clock):
        for _ in range(60):
            client.post("/contact", json={})
        res = client.post("/contact", json={})
        assert res.status_code == 429 and "Retry-After" in res.headers

    def test_the_allowance_comes_back_after_an_hour(self, client, clock, monkeypatch):
        fake = {"t": 5000.0}
        monkeypatch.setattr(security.time, "monotonic", lambda: fake["t"])
        token = get_token(client)
        clock["now"] += 3
        for n in range(10):
            send(client, "/contact", {**CONTACT, "email": f"p{n}@example.com"}, token=token)
        assert send(client, "/contact", CONTACT, token=token).status_code == 429
        fake["t"] += 3601
        assert send(client, "/contact", CONTACT, token=token).status_code == 201

    def test_form_token_requests_are_limited_too(self, client, clock):
        for _ in range(120):
            assert client.get("/forms/token").status_code == 200
        assert client.get("/forms/token").status_code == 429


class TestContentChecks:
    def go(self, client, clock, message):
        token = get_token(client)
        clock["now"] += 3
        return send(client, "/contact", {**CONTACT, "message": message}, token=token)

    def test_two_links_are_allowed(self, client, clock):
        assert self.go(client, clock, "See https://a.example and www.b.example please").status_code == 201

    def test_three_links_are_refused_with_a_helpful_message(self, client, clock):
        res = self.go(client, clock, "http://a.example http://b.example https://c.example buy now")
        assert res.status_code == 400
        assert res.get_json()["errors"]["message"] == "Please include no more than 2 links."
        assert Contact.query.count() == 0

    def test_link_check_ignores_upper_case(self, client, clock):
        assert self.go(client, clock, "HTTP://A.EXAMPLE HTTPS://B.EXAMPLE WWW.C.EXAMPLE").status_code == 400

    def test_very_long_messages_are_refused(self, client, clock):
        res = self.go(client, clock, "x" * 5001)
        assert res.status_code == 400 and "5000" in res.get_json()["errors"]["message"]

    def test_a_message_of_exactly_the_limit_is_fine(self, client, clock):
        assert self.go(client, clock, "x" * 5000).status_code == 201

    def test_admins_adding_content_are_not_held_to_these_rules(self, client, clock, auth_headers):
        text = " ".join(f"https://example.com/{i}" for i in range(6))
        res = client.post("/programs", json={"name": "Links", "description": text}, headers=auth_headers)
        assert res.status_code == 201   # no token, no link limit for a logged-in admin


class TestRequestLimitsAndErrors:
    def test_a_huge_request_is_refused_as_json(self, client):
        res = client.post("/contact", data="x" * 70000, content_type="application/json")
        assert res.status_code == 413 and res.get_json() == {"error": "That request is too large."}

    def test_unknown_address_gives_json(self, client):
        res = client.get("/no-such-page")
        assert res.status_code == 404 and res.get_json() == {"error": "That address does not exist."}

    def test_wrong_method_gives_json(self, client):
        res = client.put("/contact/")
        assert res.status_code == 405 and "not allowed" in res.get_json()["error"]


class TestEverythingElseIsUnaffected:
    def test_public_content_can_still_be_read_without_a_token(self, client, clock):
        assert client.get("/programs").status_code == 200

    def test_admin_login_does_not_need_a_form_token(self, client, clock, admin):
        res = client.post("/auth/login", json={"email": "admin@example.com", "password": "a-good-password-123"})
        assert res.status_code == 200

    def test_admin_tools_do_not_need_a_form_token(self, client, clock, auth_headers):
        assert client.get("/contact", headers=auth_headers).status_code == 200


class TestRateLimiterUnit:
    def test_counts_blocks_and_recovers(self, monkeypatch):
        t = {"now": 100.0}
        monkeypatch.setattr(security.time, "monotonic", lambda: t["now"])
        limiter = security.RateLimiter(max_events=3, window_seconds=60)
        assert [limiter.hit("a") for _ in range(3)] == [0, 0, 0]
        wait = limiter.hit("a")
        assert 0 < wait <= 60
        assert limiter.hit("b") == 0           # other keys are independent
        t["now"] += 61
        assert limiter.hit("a") == 0           # the window has passed
