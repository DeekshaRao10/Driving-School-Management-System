from pydantic import BaseModel, ConfigDict


class InstructorResponse(BaseModel):
    id: int
    name: str
    phone: str
    gender: str | None
    status: str

    model_config = ConfigDict(from_attributes=True)


class InstructorListResponse(BaseModel):
    items: list[InstructorResponse]
    total: int