from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.core.dependencies import require_role
from app.models.user import User
from app.models.learner import Learner
from app.models.lesson import Lesson
from app.schemas.learner_progress import LearnerProgressResponse

router = APIRouter(
    prefix="/learner-progress",
    tags=["Learner Progress"]
)


@router.get("/{learner_id}", response_model=LearnerProgressResponse)
def get_learner_progress(
    learner_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    learner = db.query(Learner).filter(
        Learner.id == learner_id
    ).first()

    if not learner:
        raise HTTPException(
            status_code=404,
            detail="Learner not found"
        )

    lessons = db.query(Lesson).filter(
        Lesson.learner_id == learner_id
    ).all()

    completed = sum(1 for lesson in lessons if lesson.status == "completed")
    scheduled = sum(1 for lesson in lessons if lesson.status == "scheduled")
    cancelled = sum(1 for lesson in lessons if lesson.status == "cancelled")
    late_cancelled = sum(
        1 for lesson in lessons if lesson.status == "late_cancelled"
    )

    course = learner.course

    remaining = None

    if course.total_lessons is not None:
        remaining = max(
            course.total_lessons - completed - late_cancelled,
            0
        )

    return {
        "learner_id": learner.id,
        "learner_name": learner.name,
        "total_lessons": len(lessons),
        "completed_lessons": completed,
        "scheduled_lessons": scheduled,
        "cancelled_lessons": cancelled,
        "late_cancelled_lessons": late_cancelled,
        "remaining_lessons": remaining
    }