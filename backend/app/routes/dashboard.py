
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database.connection import get_db
from app.core.dependencies import require_role
from app.models.user import User
from app.models.learner import Learner
from app.models.course import Course
from app.models.instructor import Instructor
from app.models.vehicle import Vehicle
from app.models.lesson import Lesson
from app.models.payment import Payment
from app.schemas.dashboard import DashboardResponse

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("", response_model=DashboardResponse)
def get_dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    total_learners = db.query(func.count(Learner.id)).scalar()
    total_courses = db.query(func.count(Course.id)).scalar()
    total_instructors = db.query(func.count(Instructor.id)).scalar()
    total_vehicles = db.query(func.count(Vehicle.id)).scalar()
    total_lessons = db.query(func.count(Lesson.id)).scalar()
    total_payments = db.query(func.count(Payment.id)).scalar()

    total_revenue = db.query(
        func.coalesce(func.sum(Payment.amount), 0)
    ).filter(
        Payment.status == "paid"
    ).scalar()

    active_learners = db.query(func.count(Learner.id)).filter(
        Learner.status == "active"
    ).scalar()

    scheduled_lessons = db.query(func.count(Lesson.id)).filter(
        Lesson.status == "scheduled"
    ).scalar()

    return {
        "total_learners": total_learners,
        "total_courses": total_courses,
        "total_instructors": total_instructors,
        "total_vehicles": total_vehicles,
        "total_lessons": total_lessons,
        "total_payments": total_payments,
        "total_revenue": total_revenue,
        "active_learners": active_learners,
        "scheduled_lessons": scheduled_lessons
    }
