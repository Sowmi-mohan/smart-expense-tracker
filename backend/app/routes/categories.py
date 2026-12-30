
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from sqlalchemy.exc import IntegrityError

from app.extensions import db
from app.models.category import Category

categories_bp = Blueprint(
    "categories",
    __name__,
    url_prefix="/api/categories"
)


def category_response(category):
    return {
        "id": category.id,
        "name": category.name,
        "category_type": category.category_type,
        "color": category.color,
        "icon": category.icon,
        "created_at": category.created_at.isoformat()
    }


@categories_bp.route("", methods=["GET"])
@jwt_required()
def get_categories():
    user_id = int(get_jwt_identity())

    categories = (
        Category.query
        .filter_by(user_id=user_id)
        .order_by(Category.name.asc())
        .all()
    )

    return jsonify({
        "status": "success",
        "categories": [category_response(c) for c in categories]
    }), 200


@categories_bp.route("", methods=["POST"])
@jwt_required()
def create_category():
    user_id = int(get_jwt_identity())
    data = request.get_json(silent=True) or {}

    name = data.get("name")
    category_type = data.get("category_type")

    if not isinstance(name, str) or not name.strip():
        return jsonify({
            "status": "error",
            "message": "Category name is required."
        }), 400

    name = name.strip()

    if len(name) > 100:
        return jsonify({
            "status": "error",
            "message": "Category name must be 100 characters or fewer."
        }), 400

    if category_type not in ("income", "expense"):
        return jsonify({
            "status": "error",
            "message": "Category type must be income or expense."
        }), 400

    color = data.get("color", "#8B5CF6")
    icon = data.get("icon", "wallet")

    if not isinstance(color, str) or len(color) > 20:
        return jsonify({
            "status": "error",
            "message": "Invalid category color."
        }), 400

    if not isinstance(icon, str) or not icon.strip() or len(icon) > 50:
        return jsonify({
            "status": "error",
            "message": "Invalid category icon."
        }), 400

    category = Category(
        name=name,
        category_type=category_type,
        color=color,
        icon=icon.strip(),
        user_id=user_id
    )

    try:
        db.session.add(category)
        db.session.commit()

        return jsonify({
            "status": "success",
            "message": "Category created successfully.",
            "category": category_response(category)
        }), 201

    except IntegrityError:
        db.session.rollback()
        return jsonify({
            "status": "error",
            "message": "This category already exists for your account."
        }), 409

    except Exception:
        db.session.rollback()
        return jsonify({
            "status": "error",
            "message": "Unable to create category."
        }), 500


@categories_bp.route("/<int:category_id>", methods=["PUT"])
@jwt_required()
def update_category(category_id):
    user_id = int(get_jwt_identity())

    category = Category.query.filter_by(
        id=category_id,
        user_id=user_id
    ).first()

    if not category:
        return jsonify({
            "status": "error",
            "message": "Category not found."
        }), 404

    data = request.get_json(silent=True) or {}

    if "name" in data:
        name = data["name"]

        if not isinstance(name, str) or not name.strip() or len(name.strip()) > 100:
            return jsonify({
                "status": "error",
                "message": "Enter a valid category name."
            }), 400

        category.name = name.strip()

    if "category_type" in data:
        if data["category_type"] not in ("income", "expense"):
            return jsonify({
                "status": "error",
                "message": "Category type must be income or expense."
            }), 400

        category.category_type = data["category_type"]

    if "color" in data:
        color = data["color"]

        if not isinstance(color, str) or len(color) > 20:
            return jsonify({
                "status": "error",
                "message": "Invalid category color."
            }), 400

        category.color = color

    if "icon" in data:
        icon = data["icon"]

        if not isinstance(icon, str) or not icon.strip() or len(icon) > 50:
            return jsonify({
                "status": "error",
                "message": "Invalid category icon."
            }), 400

        category.icon = icon.strip()

    try:
        db.session.commit()

        return jsonify({
            "status": "success",
            "message": "Category updated successfully.",
            "category": category_response(category)
        }), 200

    except IntegrityError:
        db.session.rollback()
        return jsonify({
            "status": "error",
            "message": "A category with this name and type already exists."
        }), 409

    except Exception:
        db.session.rollback()
        return jsonify({
            "status": "error",
            "message": "Unable to update category."
        }), 500


@categories_bp.route("/<int:category_id>", methods=["DELETE"])
@jwt_required()
def delete_category(category_id):
    user_id = int(get_jwt_identity())

    category = Category.query.filter_by(
        id=category_id,
        user_id=user_id
    ).first()

    if not category:
        return jsonify({
            "status": "error",
            "message": "Category not found."
        }), 404

    try:
        db.session.delete(category)
        db.session.commit()

        return jsonify({
            "status": "success",
            "message": "Category deleted successfully."
        }), 200

    except IntegrityError:
        db.session.rollback()
        return jsonify({
            "status": "error",
            "message": "This category is used by existing transactions. Remove or reassign those transactions first."
        }), 409

    except Exception:
        db.session.rollback()
        return jsonify({
            "status": "error",
            "message": "Unable to delete category."
        }), 500
