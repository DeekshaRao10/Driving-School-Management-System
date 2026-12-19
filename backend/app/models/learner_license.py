
from datetime import date

from sqlalchemy import Integer, String, Text, Date, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column

from app.database.connection import Base


class LearnerLicense(Base):
    __tablename__ = "learner_licenses"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)

    learner_id: Mapped[int] = mapped_column(
        ForeignKey("learners.id"),
        unique=True,
        nullable=False
    )

    application_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    ll_number: Mapped[str | None] = mapped_column(String(50), nullable=True)
    ll_issue_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    ll_expiry_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    driving_test_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    driving_license_number: Mapped[str | None] = mapped_column(String(50), nullable=True)

    status: Mapped[str] = mapped_column(
        String(30),
        default="not_applied",
        nullable=False
    )

    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
