
from pydantic import BaseModel


class StudentProgressResponse(BaseModel):
    course_name: str
    total_lessons: int | None
    completed_lessons: int
    scheduled_lessons: int
    cancelled_lessons: int
    late_cancelled_lessons: int
    remaining_lessons: int | None
    progress_percentage: float | None
