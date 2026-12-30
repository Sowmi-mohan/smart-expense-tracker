
from datetime import datetime, timezone

from app.extensions import db


class Category(db.Model):

    __tablename__ = "categories"

    id = db.Column(
        db.Integer,
        primary_key=True
    )

    name = db.Column(
        db.String(100),
        nullable=False
    )

    category_type = db.Column(
        db.String(20),
        nullable=False
    )

    color = db.Column(
        db.String(20),
        nullable=False,
        default="#8B5CF6"
    )

    icon = db.Column(
        db.String(50),
        nullable=False,
        default="wallet"
    )

    user_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False
    )

    created_at = db.Column(
        db.DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    __table_args__ = (
        db.UniqueConstraint(
            "user_id",
            "name",
            "category_type",
            name="unique_user_category"
        ),
        db.CheckConstraint(
            "category_type IN ('income', 'expense')",
            name="valid_category_type"
        )
    )

    def __repr__(self):
        return f"<Category {self.name}>"
