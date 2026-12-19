import secrets

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.core.dependencies import require_role
from app.database.connection import get_db
from app.core.security import hash_password
from app.models.course import Course
from app.models.enquiry import Enquiry
from app.models.learner import Learner
from app.models.user import User
from app.schemas.enquiry import (
    EnquiryCreate,
    EnquiryListResponse,
    EnquiryResponse,
    EnquiryStatusUpdate,
)


router = APIRouter(prefix="/enquiries", tags=["Enquiries"])

ENQUIRY_STATUSES = {"new", "contacted", "follow_up", "converted", "closed"}


@router.post(
    "",
    response_model=EnquiryResponse,
    status_code=status.HTTP_201_CREATED
)
def create_enquiry(data: EnquiryCreate, db: Session = Depends(get_db)):
    enquiry = Enquiry(**data.model_dump())
    db.add(enquiry)
    db.commit()
    db.refresh(enquiry)
    return enquiry


@router.get("", response_model=EnquiryListResponse)
def get_enquiries(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    enquiries = db.query(Enquiry).order_by(Enquiry.created_at.desc()).all()
    return {"items": enquiries, "total": len(enquiries)}


@router.put("/{enquiry_id}/status", response_model=EnquiryResponse)
def update_enquiry_status(
    enquiry_id: int,
    data: EnquiryStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    if data.status not in ENQUIRY_STATUSES:
        raise HTTPException(
            status_code=400,
            detail=f"Status must be one of: {', '.join(sorted(ENQUIRY_STATUSES))}"
        )

    enquiry = db.query(Enquiry).filter(Enquiry.id == enquiry_id).first()
    if not enquiry:
        raise HTTPException(status_code=404, detail="Enquiry not found")

    if data.status == "converted":
        if enquiry.learner_id:
            raise HTTPException(
                status_code=409,
                detail="This enquiry has already been converted"
            )
        if not enquiry.email:
            raise HTTPException(
                status_code=400,
                detail="An email address is required before converting this enquiry"
            )
        if not data.course_id:
            raise HTTPException(
                status_code=422,
                detail="course_id is required when converting an enquiry"
            )

        course = db.query(Course).filter(Course.id == data.course_id).first()
        if not course:
            raise HTTPException(status_code=404, detail="Course not found")
        normalized_email = enquiry.email.strip().lower()
        if db.query(User).filter(func.lower(User.email) == normalized_email).first():
            raise HTTPException(
                status_code=409,
                detail="An account already exists for this email address"
            )

        temporary_password = data.initial_password or secrets.token_urlsafe(12)
        learner = Learner(
            name=enquiry.name,
            email=normalized_email,
            phone=enquiry.phone,
            course_id=course.id,
        )
        db.add(learner)
        db.flush()
        user = User(
            name=enquiry.name,
            email=normalized_email,
            phone=enquiry.phone,
            hashed_password=hash_password(temporary_password),
            role="student",
            learner_id=learner.id,
            is_approved=True,
        )
        db.add(user)
        enquiry.learner_id = learner.id
        enquiry.status = "converted"

        try:
            db.commit()
        except IntegrityError:
            db.rollback()
            raise HTTPException(
                status_code=409,
                detail="A learner account with this email already exists"
            )
        db.refresh(enquiry)
        response = EnquiryResponse.model_validate(enquiry)
        response.temporary_password = temporary_password
        return response

    enquiry.status = data.status
    db.commit()
    db.refresh(enquiry)
    return enquiry
