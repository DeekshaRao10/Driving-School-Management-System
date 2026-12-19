from decimal import Decimal
from pydantic import BaseModel, ConfigDict


class CourseResponse(BaseModel):
    id: int
    name: str
    fee: Decimal
    total_lessons: int | None
    lesson_duration: int

    model_config = ConfigDict(from_attributes=True)


class CourseListResponse(BaseModel):
    items: list[CourseResponse]
    total: int