
from datetime import time, datetime
from zoneinfo import ZoneInfo

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.core.dependencies import require_role
from app.models.user import User
from app.models.lesson import Lesson
from app.models.learner import Learner
from app.models.instructor import Instructor
from app.models.vehicle import Vehicle
from app.schemas.lesson import (
    LessonCreate,
    LessonUpdate,
    LessonResponse,
    LessonListResponse
)

router = APIRouter(prefix="/lessons", tags=["Lessons"])

INDIA_TIMEZONE = ZoneInfo("Asia/Kolkata")


def validate_lesson(db: Session, lesson_data: dict, exclude_id=None):

    if lesson_data["end_time"] <= lesson_data["start_time"]:
        raise HTTPException(
            status_code=400,
            detail="End time must be after start time"
        )

    if (
        lesson_data["start_time"] < time(6, 0)
        or lesson_data["end_time"] > time(20, 0)
    ):
        raise HTTPException(
            status_code=400,
            detail="Lessons must be scheduled between 6 AM and 8 PM"
        )

    learner = db.query(Learner).filter(
        Learner.id == lesson_data["learner_id"]
    ).first()

    if not learner:
        raise HTTPException(
            status_code=400,
            detail="Learner does not exist"
        )

    instructor = db.query(Instructor).filter(
        Instructor.id == lesson_data["instructor_id"]
    ).first()

    if not instructor or instructor.status != "available":
        raise HTTPException(
            status_code=400,
            detail="Instructor is not available"
        )

    vehicle = db.query(Vehicle).filter(
        Vehicle.id == lesson_data["vehicle_id"]
    ).first()

    if not vehicle or vehicle.status != "available":
        raise HTTPException(
            status_code=400,
            detail="Vehicle is not available"
        )

    overlapping_query = db.query(Lesson).filter(
        Lesson.lesson_date == lesson_data["lesson_date"],
        Lesson.status.notin_(["cancelled", "late_cancelled"]),
        Lesson.start_time < lesson_data["end_time"],
        Lesson.end_time > lesson_data["start_time"]
    )

    if exclude_id is not None:
        overlapping_query = overlapping_query.filter(
            Lesson.id != exclude_id
        )

    overlapping_lessons = overlapping_query.all()

    for existing_lesson in overlapping_lessons:

        if existing_lesson.instructor_id == lesson_data["instructor_id"]:
            raise HTTPException(
                status_code=400,
                detail="Instructor already has a lesson during this time"
            )

        if existing_lesson.vehicle_id == lesson_data["vehicle_id"]:
            raise HTTPException(
                status_code=400,
                detail="Vehicle is already booked during this time"
            )


def get_cancellation_status(lesson):
    lesson_start = datetime.combine(
        lesson.lesson_date,
        lesson.start_time
    ).replace(tzinfo=INDIA_TIMEZONE)

    current_time = datetime.now(INDIA_TIMEZONE)

    remaining_time = lesson_start - current_time

    if remaining_time.total_seconds() < 3 * 60 * 60:
        return "late_cancelled"

    return "cancelled"


@router.get("", response_model=LessonListResponse)
def get_lessons(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    lessons = db.query(Lesson).order_by(
        Lesson.lesson_date,
        Lesson.start_time
    ).all()

    return {
        "items": lessons,
        "total": len(lessons)
    }


@router.post(
    "",
    response_model=LessonResponse,
    status_code=status.HTTP_201_CREATED
)
def create_lesson(
    lesson_data: LessonCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    data = lesson_data.model_dump()

    if data["status"] in ["cancelled", "late_cancelled"]:
        raise HTTPException(
            status_code=400,
            detail="A new lesson cannot be created as cancelled"
        )

    validate_lesson(db, data)

    lesson = Lesson(**data)

    db.add(lesson)
    db.commit()
    db.refresh(lesson)

    return lesson


@router.put("/{lesson_id}", response_model=LessonResponse)
def update_lesson(
    lesson_id: int,
    lesson_data: LessonUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    lesson = db.query(Lesson).filter(
        Lesson.id == lesson_id
    ).first()

    if not lesson:
        raise HTTPException(
            status_code=404,
            detail="Lesson not found"
        )

    update_data = lesson_data.model_dump(exclude_unset=True)

    if lesson.status in ["cancelled", "late_cancelled"]:
        raise HTTPException(
            status_code=400,
            detail="Cancelled lessons cannot be updated"
        )

    if update_data.get("status") == "cancelled":
        update_data["status"] = get_cancellation_status(lesson)

    final_data = {
        "learner_id": lesson.learner_id,
        "instructor_id": lesson.instructor_id,
        "vehicle_id": lesson.vehicle_id,
        "lesson_date": lesson.lesson_date,
        "start_time": lesson.start_time,
        "end_time": lesson.end_time,
        "status": lesson.status,
        "notes": lesson.notes
    }

    final_data.update(update_data)

    if final_data["status"] not in ["cancelled", "late_cancelled"]:
        validate_lesson(db, final_data, exclude_id=lesson.id)

    for key, value in update_data.items():
        setattr(lesson, key, value)

    db.commit()
    db.refresh(lesson)

    return lesson
