from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.connection import get_db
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


def validate_lesson(db, lesson_data, exclude_id=None):
    if lesson_data["end_time"] <= lesson_data["start_time"]:
        raise HTTPException(
            status_code=400,
            detail="End time must be after start time"
        )

    if lesson_data["start_time"].hour < 6 or (
        lesson_data["end_time"].hour > 20 or
        (lesson_data["end_time"].hour == 20 and lesson_data["end_time"].minute > 0)
    ):
        raise HTTPException(
            status_code=400,
            detail="Lessons must be scheduled between 6 AM and 8 PM"
        )

    learner = db.query(Learner).filter(
        Learner.id == lesson_data["learner_id"]
    ).first()

    instructor = db.query(Instructor).filter(
        Instructor.id == lesson_data["instructor_id"]
    ).first()

    vehicle = db.query(Vehicle).filter(
        Vehicle.id == lesson_data["vehicle_id"]
    ).first()

    if not learner:
        raise HTTPException(status_code=400, detail="Learner does not exist")

    if not instructor:
        raise HTTPException(status_code=400, detail="Instructor does not exist")

    if not vehicle:
        raise HTTPException(status_code=400, detail="Vehicle does not exist")

    if instructor.status != "available":
        raise HTTPException(status_code=400, detail="Instructor is not available")

    if vehicle.status != "available":
        raise HTTPException(status_code=400, detail="Vehicle is not available")

    conflicts = db.query(Lesson).filter(
        Lesson.lesson_date == lesson_data["lesson_date"],
        Lesson.status != "cancelled",
        Lesson.start_time < lesson_data["end_time"],
        Lesson.end_time > lesson_data["start_time"]
    )

    if exclude_id is not None:
        conflicts = conflicts.filter(Lesson.id != exclude_id)

    instructor_conflict = conflicts.filter(
        Lesson.instructor_id == lesson_data["instructor_id"]
    ).first()

    if instructor_conflict:
        raise HTTPException(
            status_code=400,
            detail="Instructor already has a lesson at this time"
        )

    vehicle_conflict = conflicts.filter(
        Lesson.vehicle_id == lesson_data["vehicle_id"]
    ).first()

    if vehicle_conflict:
        raise HTTPException(
            status_code=400,
            detail="Vehicle is already booked at this time"
        )


@router.get("", response_model=LessonListResponse)
def get_lessons(db: Session = Depends(get_db)):
    lessons = db.query(Lesson).order_by(
        Lesson.lesson_date, Lesson.start_time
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
def create_lesson(lesson_data: LessonCreate, db: Session = Depends(get_db)):
    data = lesson_data.model_dump()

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
    db: Session = Depends(get_db)
):
    lesson = db.query(Lesson).filter(Lesson.id == lesson_id).first()

    if not lesson:
        raise HTTPException(status_code=404, detail="Lesson not found")

    update_data = lesson_data.model_dump(exclude_unset=True)

    current_data = {
        "learner_id": lesson.learner_id,
        "instructor_id": lesson.instructor_id,
        "vehicle_id": lesson.vehicle_id,
        "lesson_date": lesson.lesson_date,
        "start_time": lesson.start_time,
        "end_time": lesson.end_time,
        "status": lesson.status,
        "notes": lesson.notes
    }

    current_data.update(update_data)

    validate_lesson(db, current_data, exclude_id=lesson_id)

    for key, value in update_data.items():
        setattr(lesson, key, value)

    db.commit()
    db.refresh(lesson)

    return lesson