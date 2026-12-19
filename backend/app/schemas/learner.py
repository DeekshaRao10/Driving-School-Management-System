
from datetime import datetime

from pydantic import BaseModel, ConfigDict


class LearnerCreate(BaseModel):
    name: str
    email: str | None = None
    phone: str
    address: str | None = None
    course_id: int


class LearnerUpdate(BaseModel):
    name: str | None = None
    email: str | None = None
    phone: str | None = None
    address: str | None = None
    course_id: int | None = None
    status: str | None = None


class LearnerResponse(BaseModel):
    id: int
    name: str
    email: str | None
    phone: str
    address: str | None
    course_id: int
    status: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class LearnerListResponse(BaseModel):
    items: list[LearnerResponse]
    total: int
