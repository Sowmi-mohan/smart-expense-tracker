
from flask import Flask, jsonify
from flask_cors import CORS
from sqlalchemy import text

from config import Config
from app.extensions import db, migrate, bcrypt, jwt


def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    CORS(
        app,
        origins=Config.CORS_ORIGINS,
        supports_credentials=True,
        allow_headers=["Content-Type", "X-CSRF-TOKEN"]
    )

    db.init_app(app)
    migrate.init_app(app, db)
    bcrypt.init_app(app)
    jwt.init_app(app)

    # Register all database models.
    from app.models import User, Category, Transaction, Budget

    # Register authentication routes.
    from app.routes.auth import auth_bp
from app.routes.categories import categories_bp

app.register_blueprint(auth_bp)
app.register_blueprint(categories_bp)
    
    @app.route("/")
    def home():
        return jsonify({
            "message": "Smart Expense Tracker API is running!"
        })

    @app.route("/api/health")
    def health():
        return jsonify({
            "status": "success",
            "message": "Backend is working correctly"
        })

    @app.route("/api/db-check")
    def db_check():
        try:
            db.session.execute(text("SELECT 1"))
            return jsonify({
                "status": "success",
                "message": "PostgreSQL connection successful!"
            })
        except Exception:
            db.session.rollback()
            return jsonify({
                "status": "error",
                "message": "Database connection failed."
            }), 500

    return app
