from decimal import Decimal

from pydantic import BaseModel


class PublicCourseResponse(BaseModel):
    id: int
    name: str
    fee: Decimal
    total_lessons: int | None
    lesson_duration: int
    vehicle_type: str
    inclusions: list[str]


class PublicCourseListResponse(BaseModel):
    items: list[PublicCourseResponse]
    total: int


class PublicInfoResponse(BaseModel):
    cars: int
    scooters: int
    instructors: int
    courses: int
    lesson_hours: str
