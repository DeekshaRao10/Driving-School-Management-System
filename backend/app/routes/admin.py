from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.models.instructor import Instructor

router = APIRouter(prefix="/admin", tags=["Admin"])


def check_admin(current_user: User):
    if current_user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="Only admin can access this endpoint"
        )


@router.get("/instructors/pending")
def get_pending_instructors(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    check_admin(current_user)

    instructors = db.query(User).filter(
        User.role == "instructor",
        User.is_approved == False,
        User.instructor_id.isnot(None)
    ).all()

    return {
        "items": [
            {
                "user_id": user.id,
                "instructor_id": user.instructor_id,
                "name": user.name,
                "email": user.email,
                "phone": user.phone
            }
            for user in instructors
        ],
        "total": len(instructors)
    }


@router.put("/instructors/{instructor_id}/approve")
def approve_instructor(
    instructor_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    check_admin(current_user)

    user = db.query(User).filter(
        User.instructor_id == instructor_id,
        User.role == "instructor"
    ).first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="Instructor account not found"
        )

    if user.is_approved:
        raise HTTPException(
            status_code=400,
            detail="Instructor is already approved"
        )

    instructor = db.query(Instructor).filter(
        Instructor.id == instructor_id
    ).first()

    if not instructor:
        raise HTTPException(
            status_code=404,
            detail="Instructor profile not found"
        )

    user.is_approved = True
    instructor.status = "available"

    db.commit()

    return {
        "message": "Instructor approved successfully",
        "instructor_id": instructor.id,
        "is_approved": True
    }