
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.core.dependencies import require_role
from app.models.user import User
from app.models.learner import Learner
from app.models.course import Course
from app.models.lesson import Lesson
from app.schemas.student_progress import StudentProgressResponse


router = APIRouter(
    prefix="/student/progress",
    tags=["Student Progress"]
)


@router.get("", response_model=StudentProgressResponse)
def get_my_progress(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("student"))
):
    if not current_user.learner_id:
        raise HTTPException(
            status_code=400,
            detail="Complete your student profile first"
        )

    learner = db.query(Learner).filter(
        Learner.id == current_user.learner_id
    ).first()

    if not learner:
        raise HTTPException(status_code=404, detail="Student profile not found")

    course = db.query(Course).filter(
        Course.id == learner.course_id
    ).first()

    if not course:
        raise HTTPException(status_code=404, detail="Course not found")

    lessons = db.query(Lesson).filter(
        Lesson.learner_id == learner.id
    ).all()

    completed = sum(1 for lesson in lessons if lesson.status == "completed")
    scheduled = sum(1 for lesson in lessons if lesson.status == "scheduled")
    cancelled = sum(1 for lesson in lessons if lesson.status == "cancelled")
    late_cancelled = sum(
        1 for lesson in lessons if lesson.status == "late_cancelled"
    )

    if course.total_lessons is None:
        remaining = None
        percentage = None
    else:
        remaining = max(
            course.total_lessons - completed - late_cancelled,
            0
        )

        percentage = round(
            min(completed / course.total_lessons * 100, 100),
            2
        ) if course.total_lessons > 0 else 0

    return {
        "course_name": course.name,
        "total_lessons": course.total_lessons,
        "completed_lessons": completed,
        "scheduled_lessons": scheduled,
        "cancelled_lessons": cancelled,
        "late_cancelled_lessons": late_cancelled,
        "remaining_lessons": remaining,
        "progress_percentage": percentage
    }
