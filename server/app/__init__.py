# app/__init__.py
from flask import Flask, jsonify
from flask_cors import CORS
from werkzeug.exceptions import HTTPException
from flask_jwt_extended import JWTManager

from .extensions import db, migrate, api
from .config import DevelopmentConfig  # Switch later if needed
from .security import register_jwt_handlers


def create_app(config_object=DevelopmentConfig):
    app = Flask(__name__)
    app.url_map.strict_slashes = False

    # ------------------- Config -------------------
    app.config.from_object(config_object)

    # Refuse to start with missing or weak secrets: a guessable key would let
    # anyone forge a login token.
    for key in ("SECRET_KEY", "JWT_SECRET_KEY"):
        value = app.config.get(key)
        if not value or len(value) < 32:
            raise RuntimeError(
                f"{key} is missing or too short (needs 32+ characters). "
                "Set it in server/.env (see .env.example)."
            )

    # ------------------- Extensions -------------------
    db.init_app(app)
    migrate.init_app(app, db)
    jwt = JWTManager(app)
    register_jwt_handlers(jwt)
    api.init_app(app)
    origins = [o.strip() for o in app.config["CORS_ORIGINS"].split(",")]
    CORS(app, origins=origins)

    # ------------------- Import models -------------------
    from app.models.admin import AdminUser
    from app.models.contact import Contact
    from app.models.donations import Donations
    from app.models.gallery import Gallery
    from app.models.impact import Impact
    from app.models.partnership import Partnership
    from app.models.programs import Programs
    from app.models.school import School
    from app.models.testimonials import Testimonial
    from app.models.volunteers import Volunteer

    # ------------------- Register blueprints -------------------
    from app.routes.auth import auth_bp
    from app.routes.forms import forms_bp
    from app.routes.school import school_bp
    from app.routes.donations import donations_bp
    from app.routes.gallery import gallery_bp
    from app.routes.impact import impact_bp
    from app.routes.partnerships import partnerships_bp
    from app.routes.programs import programs_bp
    from app.routes.testimonials import testimonials_bp
    from app.routes.volunteers import volunteers_bp
    from app.routes.contact import contact_bp

    app.register_blueprint(auth_bp, url_prefix="/auth")
    app.register_blueprint(forms_bp, url_prefix="/forms")
    app.register_blueprint(school_bp, url_prefix="/schools")
    app.register_blueprint(donations_bp, url_prefix="/donations")
    app.register_blueprint(gallery_bp, url_prefix="/gallery")
    app.register_blueprint(impact_bp, url_prefix="/impact")
    app.register_blueprint(partnerships_bp, url_prefix="/partnerships")
    app.register_blueprint(programs_bp, url_prefix="/programs")
    app.register_blueprint(testimonials_bp, url_prefix="/testimonials")
    app.register_blueprint(volunteers_bp, url_prefix="/volunteers")
    app.register_blueprint(contact_bp, url_prefix="/contact")

    # ------------------- Errors as JSON -------------------
    @app.errorhandler(HTTPException)
    def json_http_error(error):
        if error.code is None or error.code < 400:
            return error  # redirects and the like pass through untouched
        messages = {
            404: "That address does not exist.",
            405: "That action is not allowed here.",
            413: "That request is too large.",
        }
        return jsonify({"error": messages.get(error.code, error.name)}), error.code

    # ------------------- Command-line tools -------------------
    from app.cli import register_cli
    register_cli(app)

    # ------------------- Default route -------------------
    @app.route("/")
    def home():
        return "Backend is running"

    return app
