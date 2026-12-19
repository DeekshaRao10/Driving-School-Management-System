
from pydantic import BaseModel


class StudentInstructorResponse(BaseModel):
    instructor_id: int
    instructor_name: str
    phone: str
    gender: str | None
    total_lessons: int
