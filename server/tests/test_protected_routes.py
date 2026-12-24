"""Who may do what: the rules that keep strangers out of the admin tools."""
import pytest

NOW = "2026-12-01T08:00:00"

# Website content: anyone reads, only admins change.
CONTENT = {
    "/schools": {"name": "Guruguru Christian School", "address": "Guruguru", "established_year": 2018},
    "/programs": {"name": "Meals", "description": "Lunch"},
    "/gallery": {"url": "/gallery/a.jpg", "name": "Assembly"},
    "/impact": {"description": "Meals", "metric": "meals", "value": 120, "date": NOW},
    "/testimonials": {"author": "Jane", "content": "Great", "date": "2026-11-30"},
}

# Visitor forms: anyone submits, only admins read or delete.
FORMS = {
    "/contact": {"name": "Amina", "email": "a@example.com", "message": "Hello"},
    "/volunteers": {"name": "Juma", "email": "j@example.com"},
    "/partnerships": {"org_name": "NGO", "contact_email": "n@example.org"},
    "/donations": {"donor_name": "Zawadi", "donor_email": "z@example.com", "amount": 500, "type": "one-time"},
}


class TestWebsiteContent:
    @pytest.mark.parametrize("url", CONTENT)
    def test_anyone_can_read(self, client, url):
        assert client.get(url).status_code == 200

    @pytest.mark.parametrize("url,payload", CONTENT.items())
    def test_strangers_cannot_create(self, client, url, payload):
        res = client.post(url, json=payload)
        assert res.status_code == 401
        assert client.get(url).get_json() == []          # and nothing was saved

    @pytest.mark.parametrize("url,payload", CONTENT.items())
    def test_admin_can_create_update_delete(self, client, auth_headers, url, payload):
        created = client.post(url, json=payload, headers=auth_headers)
        assert created.status_code == 201, created.get_data(as_text=True)
        item_id = created.get_json()["id"]

        assert client.get(f"{url}/{item_id}").status_code == 200          # public read of one item

        field = next(k for k, v in payload.items() if isinstance(v, str) and k not in ("date", "url"))
        updated = client.put(f"{url}/{item_id}", json={field: "Changed"}, headers=auth_headers)
        assert updated.status_code == 200 and updated.get_json()[field] == "Changed"

        assert client.delete(f"{url}/{item_id}", headers=auth_headers).status_code == 204
        assert client.get(f"{url}/{item_id}").status_code == 404

    @pytest.mark.parametrize("url,payload", CONTENT.items())
    def test_strangers_cannot_update_or_delete(self, client, auth_headers, url, payload):
        item_id = client.post(url, json=payload, headers=auth_headers).get_json()["id"]
        assert client.put(f"{url}/{item_id}", json={"name": "Hacked"}).status_code == 401
        assert client.delete(f"{url}/{item_id}").status_code == 401
        assert client.get(f"{url}/{item_id}").status_code == 200          # still there

    def test_a_bad_token_does_not_unlock_writes(self, client):
        res = client.post("/programs", json=CONTENT["/programs"], headers={"Authorization": "Bearer nonsense"})
        assert res.status_code == 401

    def test_admin_input_is_still_validated(self, client, auth_headers):
        res = client.post("/programs", json={"name": ""}, headers=auth_headers)
        assert res.status_code == 400 and "name" in res.get_json()["errors"]

    def test_unknown_fields_cannot_be_injected(self, client, auth_headers):
        res = client.post("/programs", json={"id": 99, "name": "X"}, headers=auth_headers)
        assert res.get_json()["id"] != 99


class TestVisitorForms:
    @pytest.mark.parametrize("url,payload", FORMS.items())
    def test_visitors_can_submit(self, client, url, payload):
        res = client.post(url, json=payload)
        assert res.status_code == 201
        assert set(res.get_json()) == {"id", "message"}          # nothing personal echoed back

    @pytest.mark.parametrize("url,payload", FORMS.items())
    def test_visitors_cannot_read_submissions(self, client, url, payload):
        client.post(url, json=payload)
        assert client.get(url).status_code == 401

    @pytest.mark.parametrize("url,payload", FORMS.items())
    def test_admin_can_read_newest_first(self, client, auth_headers, url, payload):
        client.post(url, json=payload)
        second = {k: ("second_" + v if isinstance(v, str) and "@" in v else v) for k, v in payload.items()}
        first_key = next(iter(payload))
        second[first_key] = "Second"
        client.post(url, json=second)
        rows = client.get(url, headers=auth_headers).get_json()
        assert len(rows) == 2 and rows[0][first_key] == "Second"

    @pytest.mark.parametrize("url,payload", FORMS.items())
    def test_only_admin_can_delete(self, client, auth_headers, url, payload):
        item_id = client.post(url, json=payload).get_json()["id"]
        assert client.delete(f"{url}/{item_id}").status_code == 401
        assert client.delete(f"{url}/{item_id}", headers=auth_headers).status_code == 204
        assert client.get(url, headers=auth_headers).get_json() == []

    @pytest.mark.parametrize("url,payload", FORMS.items())
    def test_submissions_cannot_be_edited_by_anyone(self, client, auth_headers, url, payload):
        item_id = client.post(url, json=payload).get_json()["id"]
        assert client.put(f"{url}/{item_id}", json={"message": "x"}, headers=auth_headers).status_code == 405

    def test_form_validation_still_applies(self, client):
        bad_email = client.post("/contact", json={"name": "A", "email": "nope", "message": "x"})
        assert bad_email.status_code == 400
        bad_amount = client.post("/donations", json={"donor_name": "Z", "donor_email": "z@example.com",
                                                      "amount": 0, "type": "one-time"})
        assert bad_amount.status_code == 400

    def test_a_visitor_can_send_the_same_email_twice(self, client):
        for _ in range(2):
            assert client.post("/contact", json={"name": "A", "email": "same@example.com", "message": "hi"}).status_code == 201


class TestCors:
    def test_browser_may_send_the_authorization_header(self, client):
        res = client.options("/programs", headers={
            "Origin": "http://localhost:3000",
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "authorization,content-type",
        })
        assert res.status_code == 200
        allowed = res.headers.get("Access-Control-Allow-Headers", "").lower()
        assert "authorization" in allowed and "content-type" in allowed
