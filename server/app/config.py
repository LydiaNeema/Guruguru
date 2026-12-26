# app/config.py
import os
from datetime import timedelta
from dotenv import load_dotenv

BASE_DIR = os.path.abspath(os.path.dirname(__file__))
SERVER_DIR = os.path.join(BASE_DIR, "..")
INSTANCE_DIR = os.path.join(SERVER_DIR, "instance")

# Load values from server/.env (ignored by git)
load_dotenv(os.path.join(SERVER_DIR, ".env"))

# SQLite needs this folder to exist before it can create the database file
os.makedirs(INSTANCE_DIR, exist_ok=True)


class Config:
    SECRET_KEY = os.getenv("SECRET_KEY")
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY")
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    # How long a login lasts before the admin must sign in again
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=8)

    # Which websites may call this API from a browser. "*" (any) is fine while
    # developing; in production set CORS_ORIGINS to your real site address,
    # e.g. CORS_ORIGINS=https://guruguru.school
    CORS_ORIGINS = os.getenv("CORS_ORIGINS", "*")

    # Biggest request body accepted (messages are at most a few thousand characters)
    MAX_CONTENT_LENGTH = 64 * 1024

    # Spam protection on the public forms (see app/antispam.py)
    ANTISPAM_ENABLED = True
    ANTISPAM_MIN_SECONDS = 2            # a form submitted faster than this is not a person
    ANTISPAM_MAX_AGE_SECONDS = 4 * 3600  # a form left open longer than this must be reloaded


class DevelopmentConfig(Config):
    DEBUG = True
    SQLALCHEMY_DATABASE_URI = os.getenv(
        "DATABASE_URL",
        "sqlite:///" + os.path.join(INSTANCE_DIR, "app.db"),
    )


class TestingConfig(Config):
    TESTING = True
    SECRET_KEY = "test-secret-key-for-automated-tests-only"
    JWT_SECRET_KEY = "test-jwt-secret-key-for-automated-tests-only"
    ANTISPAM_ENABLED = False  # the spam tests switch it on themselves
    SQLALCHEMY_DATABASE_URI = "sqlite:///:memory:"


class ProductionConfig(Config):
    DEBUG = False
    SQLALCHEMY_DATABASE_URI = os.getenv("DATABASE_URL", "sqlite:///prod.db")
