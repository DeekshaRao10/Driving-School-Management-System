from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import require_role
from app.database.connection import get_db
from app.models.enquiry import Enquiry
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

    enquiry.status = data.status
    db.commit()
    db.refresh(enquiry)
    return enquiry
