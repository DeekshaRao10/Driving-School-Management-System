
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.core.dependencies import require_role
from app.models.user import User
from app.models.lesson import Lesson
from app.models.instructor import Instructor
from app.schemas.student_instructor import StudentInstructorResponse


router = APIRouter(
    prefix="/student/instructors",
    tags=["Student Instructors"]
)


@router.get("", response_model=list[StudentInstructorResponse])
def get_my_instructors(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("student"))
):
    if not current_user.learner_id:
        raise HTTPException(
            status_code=400,
            detail="Complete your student profile first"
        )

    lessons = db.query(Lesson).filter(
        Lesson.learner_id == current_user.learner_id
    ).all()

    instructor_ids = list(set(
        lesson.instructor_id
        for lesson in lessons
    ))

    instructors = db.query(Instructor).filter(
        Instructor.id.in_(instructor_ids)
    ).all() if instructor_ids else []

    result = []

    for instructor in instructors:
        total_lessons = sum(
            1 for lesson in lessons
            if lesson.instructor_id == instructor.id
        )

        result.append({
            "instructor_id": instructor.id,
            "instructor_name": instructor.name,
            "phone": instructor.phone,
            "gender": instructor.gender,
            "total_lessons": total_lessons
        })

    return result
