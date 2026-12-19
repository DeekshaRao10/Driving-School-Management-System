
from pydantic import BaseModel, Field


class LessonProgressUpdate(BaseModel):
    notes: str = Field(min_length=1)
    status: str
