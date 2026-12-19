from pydantic import BaseModel


class StudentProfileCreate(BaseModel):
    address: str
    course_id: int


class InstructorProfileCreate(BaseModel):
    gender: str | None = None