
from datetime import date, time

from sqlalchemy import (
    Integer, String, Text, Date, Time, ForeignKey, Index
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.connection import Base


class Lesson(Base):
    __tablename__ = "lessons"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)

    learner_id: Mapped[int] = mapped_column(
        ForeignKey("learners.id"),
        nullable=False
    )

    instructor_id: Mapped[int] = mapped_column(
        ForeignKey("instructors.id"),
        nullable=False
    )

    vehicle_id: Mapped[int] = mapped_column(
        ForeignKey("vehicles.id"),
        nullable=False
    )

    lesson_date: Mapped[date] = mapped_column(Date, nullable=False)
    start_time: Mapped[time] = mapped_column(Time, nullable=False)
    end_time: Mapped[time] = mapped_column(Time, nullable=False)

    status: Mapped[str] = mapped_column(
        String(20),
        default="scheduled",
        nullable=False
    )

    notes: Mapped[str | None] = mapped_column(Text, nullable=True)

    learner = relationship("Learner", back_populates="lessons")
    instructor = relationship("Instructor", back_populates="lessons")
    vehicle = relationship("Vehicle", back_populates="lessons")

    __table_args__ = (
        Index("ix_lessons_lesson_date", "lesson_date"),
    )
