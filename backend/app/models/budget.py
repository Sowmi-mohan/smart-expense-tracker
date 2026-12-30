
from datetime import datetime, timezone

from app.extensions import db


class Budget(db.Model):

    __tablename__ = "budgets"

    id = db.Column(
        db.Integer,
        primary_key=True
    )

    name = db.Column(
        db.String(100),
        nullable=False
    )

    amount = db.Column(
        db.Numeric(12, 2),
        nullable=False
    )

    spent_amount = db.Column(
        db.Numeric(12, 2),
        nullable=False,
        default=0
    )

    start_date = db.Column(
        db.Date,
        nullable=False
    )

    end_date = db.Column(
        db.Date,
        nullable=False
    )

    user_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False
    )

    category_id = db.Column(
        db.Integer,
        db.ForeignKey("categories.id", ondelete="CASCADE"),
        nullable=True
    )

    created_at = db.Column(
        db.DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    __table_args__ = (
        db.CheckConstraint(
            "amount > 0",
            name="positive_budget_amount"
        ),
        db.CheckConstraint(
            "spent_amount >= 0",
            name="nonnegative_spent_amount"
        ),
        db.CheckConstraint(
            "end_date >= start_date",
            name="valid_budget_dates"
        )
    )
