from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.models.learner import Learner
from app.models.instructor import Instructor
from app.models.course import Course
from app.schemas.profile import (
    StudentProfileCreate,
    InstructorProfileCreate
)

router = APIRouter(prefix="/profiles", tags=["Profiles"])


@router.post("/student")
def complete_student_profile(
    profile_data: StudentProfileCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "student":
        raise HTTPException(status_code=403, detail="Only students can use this endpoint")

    if current_user.learner_id:
        raise HTTPException(status_code=400, detail="Student profile already exists")

    course = db.query(Course).filter(
        Course.id == profile_data.course_id
    ).first()

    if not course:
        raise HTTPException(status_code=400, detail="Selected course does not exist")

    learner = Learner(
        name=current_user.name,
        email=current_user.email,
        phone=current_user.phone,
        address=profile_data.address,
        course_id=profile_data.course_id
    )

    db.add(learner)
    db.flush()

    current_user.learner_id = learner.id

    db.commit()
    db.refresh(learner)

    return {
        "message": "Student profile completed successfully",
        "learner_id": learner.id
    }


@router.post("/instructor")
def complete_instructor_profile(
    profile_data: InstructorProfileCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "instructor":
        raise HTTPException(status_code=403, detail="Only instructors can use this endpoint")

    if current_user.instructor_id:
        raise HTTPException(status_code=400, detail="Instructor profile already exists")

    instructor = Instructor(
        name=current_user.name,
        phone=current_user.phone,
        gender=profile_data.gender,
        status="unavailable"
    )

    db.add(instructor)
    db.flush()

    current_user.instructor_id = instructor.id

    db.commit()
    db.refresh(instructor)

    return {
        "message": "Instructor profile submitted successfully. Waiting for admin approval.",
        "instructor_id": instructor.id,
        "is_approved": current_user.is_approved
    }