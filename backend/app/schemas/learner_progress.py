from pydantic import BaseModel


class LearnerProgressResponse(BaseModel):
    learner_id: int
    learner_name: str
    total_lessons: int
    completed_lessons: int
    scheduled_lessons: int
    cancelled_lessons: int
    late_cancelled_lessons: int
    remaining_lessons: int | None