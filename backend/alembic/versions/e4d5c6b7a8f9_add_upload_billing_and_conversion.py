"""add uploaded document storage, payment tax details and invoices

Revision ID: e4d5c6b7a8f9
Revises: f1a2b3c4d5e6
Create Date: 2026-12-19 22:42:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "e4d5c6b7a8f9"
down_revision: Union[str, Sequence[str], None] = "f1a2b3c4d5e6"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        "learner_documents",
        sa.Column("file_path", sa.String(length=500), nullable=True),
    )
    op.add_column(
        "enquiries",
        sa.Column("learner_id", sa.Integer(), nullable=True),
    )
    op.create_foreign_key(
        "fk_enquiries_learner_id_learners",
        "enquiries",
        "learners",
        ["learner_id"],
        ["id"],
    )
    op.create_unique_constraint(
        "uq_enquiries_learner_id", "enquiries", ["learner_id"]
    )

    op.add_column(
        "payments",
        sa.Column(
            "gst_rate",
            sa.Numeric(precision=5, scale=2),
            server_default="18.00",
            nullable=False,
        ),
    )
    op.add_column(
        "payments",
        sa.Column(
            "gst_amount",
            sa.Numeric(precision=10, scale=2),
            server_default="0.00",
            nullable=False,
        ),
    )
    op.add_column(
        "payments",
        sa.Column(
            "total_amount",
            sa.Numeric(precision=10, scale=2),
            server_default="0.00",
            nullable=False,
        ),
    )
    op.add_column(
        "payments", sa.Column("razorpay_order_id", sa.String(length=100), nullable=True)
    )
    op.add_column(
        "payments",
        sa.Column("razorpay_payment_id", sa.String(length=100), nullable=True),
    )
    op.create_unique_constraint(
        "uq_payments_razorpay_order_id", "payments", ["razorpay_order_id"]
    )
    op.create_unique_constraint(
        "uq_payments_razorpay_payment_id", "payments", ["razorpay_payment_id"]
    )
    op.execute(
        "UPDATE payments SET "
        "gst_rate = 0, gst_amount = 0, total_amount = amount"
    )

    op.create_table(
        "invoices",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("payment_id", sa.Integer(), nullable=False),
        sa.Column("invoice_number", sa.String(length=40), nullable=False),
        sa.Column("learner_name", sa.String(length=150), nullable=False),
        sa.Column("learner_email", sa.String(length=150), nullable=True),
        sa.Column("learner_address", sa.Text(), nullable=True),
        sa.Column("business_name", sa.String(length=150), nullable=False),
        sa.Column("business_gstin", sa.String(length=20), nullable=True),
        sa.Column("business_address", sa.Text(), nullable=True),
        sa.Column("subtotal", sa.Numeric(precision=10, scale=2), nullable=False),
        sa.Column("gst_rate", sa.Numeric(precision=5, scale=2), nullable=False),
        sa.Column("gst_amount", sa.Numeric(precision=10, scale=2), nullable=False),
        sa.Column("total_amount", sa.Numeric(precision=10, scale=2), nullable=False),
        sa.Column(
            "issued_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.ForeignKeyConstraint(["payment_id"], ["payments.id"]),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("invoice_number"),
        sa.UniqueConstraint("payment_id"),
    )
    op.create_index(op.f("ix_invoices_id"), "invoices", ["id"], unique=False)


def downgrade() -> None:
    op.drop_index(op.f("ix_invoices_id"), table_name="invoices")
    op.drop_table("invoices")
    op.drop_constraint("uq_payments_razorpay_payment_id", "payments", type_="unique")
    op.drop_constraint("uq_payments_razorpay_order_id", "payments", type_="unique")
    op.drop_column("payments", "razorpay_payment_id")
    op.drop_column("payments", "razorpay_order_id")
    op.drop_column("payments", "total_amount")
    op.drop_column("payments", "gst_amount")
    op.drop_column("payments", "gst_rate")
    op.drop_constraint("uq_enquiries_learner_id", "enquiries", type_="unique")
    op.drop_constraint(
        "fk_enquiries_learner_id_learners", "enquiries", type_="foreignkey"
    )
    op.drop_column("enquiries", "learner_id")
    op.drop_column("learner_documents", "file_path")
