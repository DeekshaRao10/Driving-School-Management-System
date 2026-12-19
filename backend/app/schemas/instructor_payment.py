from datetime import date, datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field


class InstructorPaymentCreate(BaseModel):
    instructor_id: int
    period_start: date
    period_end: date
    per_lesson_rate: Decimal = Field(gt=0)


class InstructorPaymentStatusUpdate(BaseModel):
    status: str


class InstructorPaymentResponse(BaseModel):
    id: int
    instructor_id: int
    period_start: date
    period_end: date
    completed_lessons: int
    per_lesson_rate: Decimal
    amount: Decimal
    status: str
    paid_at: datetime | None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class InstructorPaymentListResponse(BaseModel):
    items: list[InstructorPaymentResponse]
    total: int
