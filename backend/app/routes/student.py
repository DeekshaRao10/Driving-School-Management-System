
from datetime import datetime, time
from zoneinfo import ZoneInfo
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.core.dependencies import require_role
from app.models.user import User
from app.models.learner import Learner
from app.models.lesson import Lesson
from app.models.payment import Payment
from app.models.learner_license import LearnerLicense
from app.models.instructor import Instructor
from app.models.vehicle import Vehicle
from app.schemas.learner import LearnerResponse
from pydantic import BaseModel


router = APIRouter(prefix="/student", tags=["Student"])

INDIA_TIMEZONE = ZoneInfo("Asia/Kolkata")


class StudentLessonReschedule(BaseModel):
    lesson_date: datetime
    start_time: time
    end_time: time


def get_student_learner(current_user: User, db: Session):
    if not current_user.learner_id:
        raise HTTPException(
            status_code=400,
            detail="Please complete your student profile first"
        )

    learner = db.query(Learner).filter(
        Learner.id == current_user.learner_id
    ).first()

    if not learner:
        raise HTTPException(status_code=404, detail="Student profile not found")

    return learner


def get_cancellation_status(lesson):
    lesson_start = datetime.combine(
        lesson.lesson_date,
        lesson.start_time
    ).replace(tzinfo=INDIA_TIMEZONE)

    current_time = datetime.now(INDIA_TIMEZONE)

    if (lesson_start - current_time).total_seconds() < 3 * 60 * 60:
        return "late_cancelled"

    return "cancelled"


@router.get("/profile", response_model=LearnerResponse)
def get_my_profile(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("student"))
):
    return get_student_learner(current_user, db)


@router.get("/lessons")
def get_my_lessons(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("student"))
):
    learner = get_student_learner(current_user, db)

    lessons = db.query(Lesson).filter(
        Lesson.learner_id == learner.id
    ).order_by(
        Lesson.lesson_date,
        Lesson.start_time
    ).all()

    return {"items": lessons, "total": len(lessons)}


@router.put("/lessons/{lesson_id}/cancel")
def cancel_my_lesson(
    lesson_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("student"))
):
    learner = get_student_learner(current_user, db)

    lesson = db.query(Lesson).filter(
        Lesson.id == lesson_id,
        Lesson.learner_id == learner.id
    ).first()

    if not lesson:
        raise HTTPException(status_code=404, detail="Lesson not found")

    if lesson.status != "scheduled":
        raise HTTPException(
            status_code=400,
            detail="Only scheduled lessons can be cancelled"
        )

    lesson.status = get_cancellation_status(lesson)

    db.commit()
    db.refresh(lesson)

    return {
        "message": "Lesson cancelled successfully",
        "lesson_id": lesson.id,
        "status": lesson.status
    }


@router.put("/lessons/{lesson_id}/reschedule")
def reschedule_my_lesson(
    lesson_id: int,
    schedule_data: StudentLessonReschedule,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("student"))
):
    learner = get_student_learner(current_user, db)

    lesson = db.query(Lesson).filter(
        Lesson.id == lesson_id,
        Lesson.learner_id == learner.id
    ).first()

    if not lesson:
        raise HTTPException(status_code=404, detail="Lesson not found")

    if lesson.status != "scheduled":
        raise HTTPException(
            status_code=400,
            detail="Only scheduled lessons can be rescheduled"
        )

    if schedule_data.end_time <= schedule_data.start_time:
        raise HTTPException(
            status_code=400,
            detail="End time must be after start time"
        )

    if schedule_data.start_time < time(6, 0) or schedule_data.end_time > time(20, 0):
        raise HTTPException(
            status_code=400,
            detail="Lessons must be scheduled between 6 AM and 8 PM"
        )

    instructor = db.query(Instructor).filter(
        Instructor.id == lesson.instructor_id
    ).first()

    if not instructor or instructor.status != "available":
        raise HTTPException(
            status_code=400,
            detail="Instructor is not available"
        )

    vehicle = db.query(Vehicle).filter(
        Vehicle.id == lesson.vehicle_id
    ).first()

    if not vehicle or vehicle.status != "available":
        raise HTTPException(
            status_code=400,
            detail="Vehicle is not available"
        )

    overlapping_lessons = db.query(Lesson).filter(
        Lesson.id != lesson.id,
        Lesson.lesson_date == schedule_data.lesson_date.date(),
        Lesson.status.notin_(["cancelled", "late_cancelled"]),
        Lesson.start_time < schedule_data.end_time,
        Lesson.end_time > schedule_data.start_time
    ).all()

    for existing in overlapping_lessons:
        if existing.instructor_id == lesson.instructor_id:
            raise HTTPException(
                status_code=400,
                detail="Instructor already has a lesson during this time"
            )

        if existing.vehicle_id == lesson.vehicle_id:
            raise HTTPException(
                status_code=400,
                detail="Vehicle is already booked during this time"
            )

    lesson.lesson_date = schedule_data.lesson_date.date()
    lesson.start_time = schedule_data.start_time
    lesson.end_time = schedule_data.end_time

    db.commit()
    db.refresh(lesson)

    return {
        "message": "Lesson rescheduled successfully",
        "lesson_id": lesson.id,
        "lesson_date": lesson.lesson_date,
        "start_time": lesson.start_time,
        "end_time": lesson.end_time
    }


@router.get("/payments")
def get_my_payments(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("student"))
):
    learner = get_student_learner(current_user, db)

    payments = db.query(Payment).filter(
        Payment.learner_id == learner.id
    ).order_by(Payment.payment_date.desc()).all()

    return {"items": payments, "total": len(payments)}


@router.get("/payments/summary")
def get_my_payment_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("student"))
):
    learner = get_student_learner(current_user, db)
    course = learner.course

    paid_payments = db.query(Payment.amount).filter(
        Payment.learner_id == learner.id,
        Payment.status == "paid"
    ).all()

    total_paid = sum(
        (payment[0] for payment in paid_payments),
        Decimal("0.00")
    )

    if course.total_lessons is None:
        completed_lessons = db.query(Lesson).filter(
            Lesson.learner_id == learner.id,
            Lesson.status.in_(["completed", "late_cancelled"])
        ).count()

        total_fee = Decimal("700.00") * completed_lessons
    else:
        total_fee = course.fee

    outstanding_balance = max(
        total_fee - total_paid,
        Decimal("0.00")
    )

    return {
        "learner_id": learner.id,
        "learner_name": learner.name,
        "course_name": course.name,
        "total_fee": total_fee,
        "total_paid": total_paid,
        "outstanding_balance": outstanding_balance
    }


@router.get("/license")
def get_my_license(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("student"))
):
    learner = get_student_learner(current_user, db)

    license_record = db.query(LearnerLicense).filter(
        LearnerLicense.learner_id == learner.id
    ).first()

    if not license_record:
        raise HTTPException(
            status_code=404,
            detail="No licence record found for your account"
        )

    return {
        "learner_id": learner.id,
        "learner_name": learner.name,
        "application_date": license_record.application_date,
        "ll_number": license_record.ll_number,
        "ll_issue_date": license_record.ll_issue_date,
        "ll_expiry_date": license_record.ll_expiry_date,
        "driving_test_date": license_record.driving_test_date,
        "driving_license_number": license_record.driving_license_number,
        "status": license_record.status,
        "notes": license_record.notes
    }
