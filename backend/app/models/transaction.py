
from datetime import datetime, timezone

from app.extensions import db


class Transaction(db.Model):

    __tablename__ = "transactions"

    id = db.Column(
        db.Integer,
        primary_key=True
    )

    title = db.Column(
        db.String(150),
        nullable=False
    )

    description = db.Column(
        db.Text,
        nullable=True
    )

    amount = db.Column(
        db.Numeric(12, 2),
        nullable=False
    )

    transaction_type = db.Column(
        db.String(20),
        nullable=False
    )

    transaction_date = db.Column(
        db.Date,
        nullable=False
    )

    payment_method = db.Column(
        db.String(50),
        nullable=True
    )

    user_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False
    )

    category_id = db.Column(
        db.Integer,
        db.ForeignKey("categories.id", ondelete="RESTRICT"),
        nullable=False
    )

    created_at = db.Column(
        db.DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    updated_at = db.Column(
        db.DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    __table_args__ = (
        db.CheckConstraint(
            "amount > 0",
            name="positive_transaction_amount"
        ),
        db.CheckConstraint(
            "transaction_type IN ('income', 'expense')",
            name="valid_transaction_type"
        ),
    )

    def __repr__(self):
        return f"<Transaction {self.title}: {self.amount}>"
