
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.core.dependencies import require_role
from app.models.user import User
from app.models.learner import Learner
from app.models.course import Course
from app.models.lesson import Lesson
from app.schemas.student_course import StudentCourseResponse


router = APIRouter(
    prefix="/student/course",
    tags=["Student Course"]
)


@router.get("", response_model=StudentCourseResponse)
def get_my_course(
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

    if not learner.course_id:
        raise HTTPException(status_code=404, detail="No course selected")

    course = db.query(Course).filter(
        Course.id == learner.course_id
    ).first()

    if not course:
        raise HTTPException(status_code=404, detail="Course not found")

    completed_lessons = db.query(Lesson).filter(
        Lesson.learner_id == learner.id,
        Lesson.status == "completed"
    ).count()

    if course.total_lessons is None:
        remaining_lessons = None
    else:
        remaining_lessons = max(
            course.total_lessons - completed_lessons,
            0
        )

    return {
        "course_id": course.id,
        "course_name": course.name,
        "course_fee": course.fee,
        "total_lessons": course.total_lessons,
        "lesson_duration": course.lesson_duration,
        "completed_lessons": completed_lessons,
        "remaining_lessons": remaining_lessons
    }
