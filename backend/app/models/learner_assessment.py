
from datetime import datetime

from sqlalchemy import Integer, String, Text, DateTime, ForeignKey, func
from sqlalchemy.orm import Mapped, mapped_column

from app.database.connection import Base


class LearnerAssessment(Base):
    __tablename__ = "learner_assessments"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)

    learner_id: Mapped[int] = mapped_column(
        ForeignKey("learners.id"),
        nullable=False
    )

    instructor_id: Mapped[int] = mapped_column(
        ForeignKey("instructors.id"),
        nullable=False
    )

    steering: Mapped[str] = mapped_column(String(30), nullable=False)
    braking: Mapped[str] = mapped_column(String(30), nullable=False)
    parking: Mapped[str] = mapped_column(String(30), nullable=False)
    road_awareness: Mapped[str] = mapped_column(String(30), nullable=False)

    remarks: Mapped[str | None] = mapped_column(Text, nullable=True)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )
