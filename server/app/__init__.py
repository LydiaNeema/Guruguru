# app/__init__.py
from flask import Flask
from flask_cors import CORS
from flask_jwt_extended import JWTManager

from .extensions import db, migrate, api
from .config import DevelopmentConfig  # Switch later if needed


def create_app():
    app = Flask(__name__)
    app.url_map.strict_slashes = False

    # ------------------- Config -------------------
    app.config.from_object(DevelopmentConfig)

    # ------------------- Extensions -------------------
    db.init_app(app)
    migrate.init_app(app, db)
    JWTManager(app)
    api.init_app(app)
    CORS(app)

    # ------------------- Import models -------------------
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
    from app.routes.school import school_bp
    from app.routes.donations import donations_bp
    from app.routes.gallery import gallery_bp
    from app.routes.impact import impact_bp
    from app.routes.partnerships import partnerships_bp
    from app.routes.programs import programs_bp
    from app.routes.testimonials import testimonials_bp
    from app.routes.volunteers import volunteers_bp
    from app.routes.contact import contact_bp

    app.register_blueprint(school_bp, url_prefix="/schools")
    app.register_blueprint(donations_bp, url_prefix="/donations")
    app.register_blueprint(gallery_bp, url_prefix="/gallery")
    app.register_blueprint(impact_bp, url_prefix="/impact")
    app.register_blueprint(partnerships_bp, url_prefix="/partnerships")
    app.register_blueprint(programs_bp, url_prefix="/programs")
    app.register_blueprint(testimonials_bp, url_prefix="/testimonials")
    app.register_blueprint(volunteers_bp, url_prefix="/volunteers")
    app.register_blueprint(contact_bp, url_prefix="/contact")

    # ------------------- Default route -------------------
    @app.route("/")
    def home():
        return "Backend is running"

    return app
