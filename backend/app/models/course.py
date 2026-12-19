
from sqlalchemy import Integer, String, Numeric
from sqlalchemy.orm import Mapped, mapped_column, relationship
from decimal import Decimal

from app.database.connection import Base


class Course(Base):
    __tablename__ = "courses"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(100), unique=True, nullable=False)
    fee: Mapped[Decimal] = mapped_column(Numeric(10, 2), nullable=False)
    total_lessons: Mapped[int | None] = mapped_column(Integer, nullable=True)
    lesson_duration: Mapped[int] = mapped_column(Integer, nullable=False)

    learners = relationship("Learner", back_populates="course")
