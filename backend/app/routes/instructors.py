from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.models.instructor import Instructor
from app.schemas.instructor import InstructorListResponse

router = APIRouter(prefix="/instructors", tags=["Instructors"])


@router.get("", response_model=InstructorListResponse)
def get_instructors(db: Session = Depends(get_db)):
    instructors = db.query(Instructor).order_by(Instructor.id).all()

    return {
        "items": instructors,
        "total": len(instructors)
    }