from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class EnquiryCreate(BaseModel):
    name: str
    phone: str
    email: str | None = None
    course_interest: str | None = None
    message: str | None = None


class EnquiryStatusUpdate(BaseModel):
    status: str
    course_id: int | None = None
    initial_password: str | None = Field(default=None, min_length=8, max_length=128)


class EnquiryResponse(BaseModel):
    id: int
    name: str
    phone: str
    email: str | None
    course_interest: str | None
    message: str | None
    status: str
    learner_id: int | None = None
    temporary_password: str | None = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class EnquiryListResponse(BaseModel):
    items: list[EnquiryResponse]
    total: int
