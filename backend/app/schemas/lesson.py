from datetime import date, time
from pydantic import BaseModel, ConfigDict


class LessonCreate(BaseModel):
    learner_id: int
    instructor_id: int
    vehicle_id: int
    lesson_date: date
    start_time: time
    end_time: time
    status: str = "scheduled"
    notes: str | None = None


class LessonUpdate(BaseModel):
    learner_id: int | None = None
    instructor_id: int | None = None
    vehicle_id: int | None = None
    lesson_date: date | None = None
    start_time: time | None = None
    end_time: time | None = None
    status: str | None = None
    notes: str | None = None


class LessonResponse(BaseModel):
    id: int
    learner_id: int
    instructor_id: int
    vehicle_id: int
    lesson_date: date
    start_time: time
    end_time: time
    status: str
    notes: str | None

    model_config = ConfigDict(from_attributes=True)


class LessonListResponse(BaseModel):
    items: list[LessonResponse]
    total: int