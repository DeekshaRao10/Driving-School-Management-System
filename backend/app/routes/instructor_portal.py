
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.core.dependencies import require_approved_instructor
from app.models.user import User
from app.models.instructor import Instructor
from app.models.lesson import Lesson
from app.models.learner import Learner
from app.schemas.instructor import InstructorResponse
from app.schemas.lesson import LessonResponse


router = APIRouter(prefix="/instructor", tags=["Instructor"])


def get_instructor_profile(current_user: User, db: Session):
    if not current_user.instructor_id:
        raise HTTPException(
            status_code=400,
            detail="Please complete your instructor profile first"
        )

    instructor = db.query(Instructor).filter(
        Instructor.id == current_user.instructor_id
    ).first()

    if not instructor:
        raise HTTPException(
            status_code=404,
            detail="Instructor profile not found"
        )

    return instructor


@router.get("/profile", response_model=InstructorResponse)
def get_my_profile(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_approved_instructor)
):
    return get_instructor_profile(current_user, db)


@router.get("/lessons")
def get_my_lessons(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_approved_instructor)
):
    instructor = get_instructor_profile(current_user, db)

    lessons = db.query(Lesson).filter(
        Lesson.instructor_id == instructor.id
    ).order_by(
        Lesson.lesson_date,
        Lesson.start_time
    ).all()

    return {"items": lessons, "total": len(lessons)}


@router.get("/lessons/{lesson_id}", response_model=LessonResponse)
def get_my_lesson(
    lesson_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_approved_instructor)
):
    instructor = get_instructor_profile(current_user, db)

    lesson = db.query(Lesson).filter(
        Lesson.id == lesson_id,
        Lesson.instructor_id == instructor.id
    ).first()

    if not lesson:
        raise HTTPException(
            status_code=404,
            detail="Lesson not found or not assigned to you"
        )

    return lesson


@router.get("/learners")
def get_my_learners(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_approved_instructor)
):
    instructor = get_instructor_profile(current_user, db)

    lessons = db.query(Lesson).filter(
        Lesson.instructor_id == instructor.id
    ).all()

    learner_ids = list(set(lesson.learner_id for lesson in lessons))

    learners = db.query(Learner).filter(
        Learner.id.in_(learner_ids)
    ).all()

    result = []

    for learner in learners:
        learner_lessons = db.query(Lesson).filter(
            Lesson.learner_id == learner.id,
            Lesson.instructor_id == instructor.id
        ).all()

        completed = sum(
            1 for lesson in learner_lessons
            if lesson.status == "completed"
        )

        result.append({
            "learner_id": learner.id,
            "learner_name": learner.name,
            "phone": learner.phone,
            "total_assigned_lessons": len(learner_lessons),
            "completed_lessons": completed,
            "scheduled_lessons": sum(
                1 for lesson in learner_lessons
                if lesson.status == "scheduled"
            )
        })

    return {
        "items": result,
        "total": len(result)
    }
