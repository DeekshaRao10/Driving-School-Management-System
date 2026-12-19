
from datetime import datetime
from pydantic import BaseModel, ConfigDict


class LearnerAssessmentCreate(BaseModel):
    learner_id: int
    steering: str
    braking: str
    parking: str
    road_awareness: str
    remarks: str | None = None


class LearnerAssessmentResponse(BaseModel):
    id: int
    learner_id: int
    instructor_id: int
    steering: str
    braking: str
    parking: str
    road_awareness: str
    remarks: str | None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class LearnerAssessmentListResponse(BaseModel):
    items: list[LearnerAssessmentResponse]
    total: int
