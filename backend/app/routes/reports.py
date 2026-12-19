from decimal import Decimal

from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.core.dependencies import require_role
from app.database.connection import get_db
from app.models.enquiry import Enquiry
from app.models.instructor import Instructor
from app.models.instructor_payment import InstructorPayment
from app.models.learner import Learner
from app.models.learner_document import LearnerDocument
from app.models.lesson import Lesson
from app.models.payment import Payment
from app.models.user import User
from app.models.vehicle import Vehicle
from app.models.vehicle_expense import VehicleExpense
from app.schemas.admin_report import AdminReportResponse


router = APIRouter(prefix="/reports", tags=["Admin Reports"])


def decimal_sum(value) -> Decimal:
    return Decimal(str(value or "0"))


@router.get("/overview", response_model=AdminReportResponse)
def get_admin_report(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    total_revenue = decimal_sum(db.query(
        func.coalesce(func.sum(Payment.amount), 0)
    ).filter(Payment.status == "paid").scalar())

    total_vehicle_expenses = decimal_sum(db.query(
        func.coalesce(func.sum(VehicleExpense.amount), 0)
    ).scalar())

    total_instructor_payments = decimal_sum(db.query(
        func.coalesce(func.sum(InstructorPayment.amount), 0)
    ).filter(InstructorPayment.status == "paid").scalar())

    pending_instructor_payments = decimal_sum(db.query(
        func.coalesce(func.sum(InstructorPayment.amount), 0)
    ).filter(InstructorPayment.status == "pending").scalar())

    return {
        "total_learners": db.query(Learner).count(),
        "total_instructors": db.query(Instructor).count(),
        "total_vehicles": db.query(Vehicle).count(),
        "total_lessons": db.query(Lesson).count(),
        "completed_lessons": db.query(Lesson).filter(
            Lesson.status == "completed"
        ).count(),
        "scheduled_lessons": db.query(Lesson).filter(
            Lesson.status == "scheduled"
        ).count(),
        "total_enquiries": db.query(Enquiry).count(),
        "new_enquiries": db.query(Enquiry).filter(
            Enquiry.status == "new"
        ).count(),
        "total_revenue": total_revenue,
        "total_vehicle_expenses": total_vehicle_expenses,
        "total_instructor_payments": total_instructor_payments,
        "pending_instructor_payments": pending_instructor_payments,
        "pending_documents": db.query(LearnerDocument).filter(
            LearnerDocument.status == "pending"
        ).count()
    }
