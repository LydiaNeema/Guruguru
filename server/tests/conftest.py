import pytest

from app import create_app, db
from app.config import TestingConfig
from app.models.admin import AdminUser
from app.security import address_throttle, login_throttle

ADMIN_EMAIL = "admin@example.com"
ADMIN_PASSWORD = "a-good-password-123"


@pytest.fixture()
def app():
    app = create_app(TestingConfig)
    with app.app_context():
        db.create_all()
        yield app
        db.session.remove()
        db.drop_all()


@pytest.fixture(autouse=True)
def fresh_throttles():
    """Each test starts with no remembered failed logins."""
    login_throttle.clear()
    address_throttle.clear()


@pytest.fixture()
def client(app):
    return app.test_client()


@pytest.fixture()
def admin(app):
    user = AdminUser(email=ADMIN_EMAIL)
    user.set_password(ADMIN_PASSWORD)
    db.session.add(user)
    db.session.commit()
    return user


@pytest.fixture()
def auth_headers(client, admin):
    res = client.post("/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
    return {"Authorization": f"Bearer {res.get_json()['access_token']}"}
