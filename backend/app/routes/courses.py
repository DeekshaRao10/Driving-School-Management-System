
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.core.dependencies import require_role
from app.models.user import User
from app.models.course import Course
from app.schemas.course import CourseListResponse

router = APIRouter(prefix="/courses", tags=["Courses"])


@router.get("", response_model=CourseListResponse)
def get_courses(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    courses = db.query(Course).order_by(Course.id).all()

    return {
        "items": courses,
        "total": len(courses)
    }
