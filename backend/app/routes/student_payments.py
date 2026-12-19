
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.core.dependencies import require_role
from app.models.user import User
from app.models.learner import Learner
from app.models.course import Course
from app.models.lesson import Lesson
from app.models.payment import Payment
from app.schemas.student_payment import StudentPaymentOverviewResponse


router = APIRouter(
    prefix="/student/payment-overview",
    tags=["Student Payments"]
)


@router.get("", response_model=StudentPaymentOverviewResponse)
def get_payment_overview(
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

    if course.name.lower() == "refresher":
        completed_lessons = db.query(Lesson).filter(
            Lesson.learner_id == learner.id,
            Lesson.status.in_(["completed", "late_cancelled"])
        ).count()

        total_fee = Decimal("700") * completed_lessons
    else:
        total_fee = Decimal(str(course.fee))

    payments = db.query(Payment).filter(
        Payment.learner_id == learner.id
    ).order_by(
        Payment.payment_date.desc()
    ).all()

    total_paid = sum(
        (payment.amount for payment in payments if payment.status == "paid"),
        Decimal("0")
    )

    outstanding_balance = max(total_fee - total_paid, Decimal("0"))

    return {
        "total_fee": total_fee,
        "total_paid": total_paid,
        "outstanding_balance": outstanding_balance,
        "payments": payments
    }
