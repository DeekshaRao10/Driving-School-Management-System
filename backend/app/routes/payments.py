
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.core.dependencies import require_role
from app.models.user import User
from app.models.payment import Payment
from app.models.learner import Learner
from app.models.lesson import Lesson
from app.schemas.payment import (
    PaymentCreate,
    PaymentResponse,
    PaymentListResponse
)
from app.schemas.payment_summary import PaymentSummaryResponse


router = APIRouter(prefix="/payments", tags=["Payments"])


def calculate_payment_summary(learner: Learner, db: Session):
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


@router.get("", response_model=PaymentListResponse)
def get_payments(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    payments = db.query(Payment).order_by(
        Payment.payment_date.desc()
    ).all()

    return {"items": payments, "total": len(payments)}


@router.post(
    "",
    response_model=PaymentResponse,
    status_code=status.HTTP_201_CREATED
)
def create_payment(
    payment_data: PaymentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    learner = db.query(Learner).filter(
        Learner.id == payment_data.learner_id
    ).first()

    if not learner:
        raise HTTPException(
            status_code=404,
            detail="Learner not found"
        )

    payment = Payment(**payment_data.model_dump())

    db.add(payment)
    db.commit()
    db.refresh(payment)

    return payment


@router.get("/summaries", response_model=list[PaymentSummaryResponse])
def get_all_payment_summaries(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    learners = db.query(Learner).order_by(Learner.name).all()

    summaries = []

    for learner in learners:
        summaries.append(calculate_payment_summary(learner, db))

    return summaries


@router.get("/{learner_id}/summary", response_model=PaymentSummaryResponse)
def get_learner_payment_summary(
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

    return calculate_payment_summary(learner, db)
