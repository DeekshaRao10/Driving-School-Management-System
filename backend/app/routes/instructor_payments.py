from datetime import datetime, timezone
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import require_role
from app.database.connection import get_db
from app.models.instructor import Instructor
from app.models.instructor_payment import InstructorPayment
from app.models.lesson import Lesson
from app.models.user import User
from app.schemas.instructor_payment import (
    InstructorPaymentCreate,
    InstructorPaymentListResponse,
    InstructorPaymentResponse,
    InstructorPaymentStatusUpdate,
)


router = APIRouter(
    prefix="/instructor-payments",
    tags=["Instructor Payments"]
)

PAYMENT_STATUSES = {"pending", "paid", "cancelled"}


@router.post(
    "",
    response_model=InstructorPaymentResponse,
    status_code=status.HTTP_201_CREATED
)
def create_instructor_payment(
    data: InstructorPaymentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    if data.period_end < data.period_start:
        raise HTTPException(
            status_code=400,
            detail="Period end must be on or after period start"
        )

    instructor = db.query(Instructor).filter(
        Instructor.id == data.instructor_id
    ).first()
    if not instructor:
        raise HTTPException(status_code=404, detail="Instructor not found")

    completed_lessons = db.query(Lesson).filter(
        Lesson.instructor_id == data.instructor_id,
        Lesson.status == "completed",
        Lesson.lesson_date >= data.period_start,
        Lesson.lesson_date <= data.period_end
    ).count()

    amount = (
        Decimal(completed_lessons) * data.per_lesson_rate
    ).quantize(Decimal("0.01"))

    payment = InstructorPayment(
        instructor_id=data.instructor_id,
        period_start=data.period_start,
        period_end=data.period_end,
        completed_lessons=completed_lessons,
        per_lesson_rate=data.per_lesson_rate,
        amount=amount,
        status="pending"
    )
    db.add(payment)
    db.commit()
    db.refresh(payment)
    return payment


@router.get("", response_model=InstructorPaymentListResponse)
def get_instructor_payments(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    payments = db.query(InstructorPayment).order_by(
        InstructorPayment.created_at.desc()
    ).all()
    return {"items": payments, "total": len(payments)}


@router.put("/{payment_id}/status", response_model=InstructorPaymentResponse)
def update_instructor_payment_status(
    payment_id: int,
    data: InstructorPaymentStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    if data.status not in PAYMENT_STATUSES:
        raise HTTPException(
            status_code=400,
            detail=f"Status must be one of: {', '.join(sorted(PAYMENT_STATUSES))}"
        )

    payment = db.query(InstructorPayment).filter(
        InstructorPayment.id == payment_id
    ).first()
    if not payment:
        raise HTTPException(status_code=404, detail="Instructor payment not found")

    payment.status = data.status
    payment.paid_at = (
        datetime.now(timezone.utc) if data.status == "paid" else None
    )
    db.commit()
    db.refresh(payment)
    return payment
