from datetime import datetime

from pydantic import BaseModel, ConfigDict


class LearnerDocumentCreate(BaseModel):
    learner_id: int
    document_type: str
    file_name: str


class LearnerDocumentStatusUpdate(BaseModel):
    status: str
    remarks: str | None = None


class LearnerDocumentResponse(BaseModel):
    id: int
    learner_id: int
    document_type: str
    file_name: str
    file_url: str | None = None
    status: str
    remarks: str | None
    uploaded_at: datetime

    model_config = ConfigDict(from_attributes=True)


class LearnerDocumentListResponse(BaseModel):
    items: list[LearnerDocumentResponse]
    total: int
