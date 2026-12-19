from datetime import datetime

from pydantic import BaseModel, ConfigDict


class EnquiryCreate(BaseModel):
    name: str
    phone: str
    email: str | None = None
    course_interest: str | None = None
    message: str | None = None


class EnquiryStatusUpdate(BaseModel):
    status: str


class EnquiryResponse(BaseModel):
    id: int
    name: str
    phone: str
    email: str | None
    course_interest: str | None
    message: str | None
    status: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class EnquiryListResponse(BaseModel):
    items: list[EnquiryResponse]
    total: int
