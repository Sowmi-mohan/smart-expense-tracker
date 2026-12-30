from flask import Blueprint, request, jsonify
from flask_jwt_extended import (
    create_access_token,
    set_access_cookies,
    unset_jwt_cookies,
    jwt_required,
    get_jwt_identity
)
from app.extensions import db, bcrypt
from app.models.user import User

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")


def make_login_response(user, status_code=200):
    access_token = create_access_token(identity=str(user.id))

    response = jsonify({
        "status": "success",
        "message": "Authentication successful",
        "user": {
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email
        }
    })

    set_access_cookies(response, access_token)
    return response, status_code


@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.get_json(silent=True) or {}

    full_name = data.get("full_name", "").strip()
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    if not full_name or not email or not password:
        return jsonify({
            "status": "error",
            "message": "All fields are required."
        }), 400

    if len(full_name) > 100 or len(email) > 120:
        return jsonify({
            "status": "error",
            "message": "Name or email is too long."
        }), 400

    if len(password) < 8 or len(password) > 128:
        return jsonify({
            "status": "error",
            "message": "Password must be between 8 and 128 characters."
        }), 400

    if User.query.filter_by(email=email).first():
        return jsonify({
            "status": "error",
            "message": "An account with this email already exists."
        }), 409

    password_hash = bcrypt.generate_password_hash(password).decode("utf-8")

    user = User(
        full_name=full_name,
        email=email,
        password_hash=password_hash
    )

    try:
        db.session.add(user)
        db.session.commit()
        return make_login_response(user, 201)
    except Exception:
        db.session.rollback()
        return jsonify({
            "status": "error",
            "message": "Unable to create account."
        }), 500


@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json(silent=True) or {}

    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    if not email or not password:
        return jsonify({
            "status": "error",
            "message": "Email and password are required."
        }), 400

    user = User.query.filter_by(email=email).first()

    if not user or not bcrypt.check_password_hash(
        user.password_hash, password
    ):
        return jsonify({
            "status": "error",
            "message": "Invalid email or password."
        }), 401

    return make_login_response(user)


@auth_bp.route("/me", methods=["GET"])
@jwt_required()
def current_user():
    user_id = int(get_jwt_identity())
    user = db.session.get(User, user_id)

    if not user:
        return jsonify({
            "status": "error",
            "message": "User not found."
        }), 404

    return jsonify({
        "status": "success",
        "user": {
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email
        }
    })


@auth_bp.route("/logout", methods=["POST"])
@jwt_required()
def logout():
    response = jsonify({
        "status": "success",
        "message": "Logged out successfully."
    })

    unset_jwt_cookies(response)
    return response