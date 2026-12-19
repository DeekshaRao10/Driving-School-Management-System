
from decimal import Decimal
from pydantic import BaseModel


class StudentCourseResponse(BaseModel):
    course_id: int
    course_name: str
    course_fee: Decimal
    total_lessons: int | None
    lesson_duration: int
    completed_lessons: int
    remaining_lessons: int | None
