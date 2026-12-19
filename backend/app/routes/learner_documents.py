from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import require_role
from app.database.connection import get_db
from app.models.learner import Learner
from app.models.learner_document import LearnerDocument
from app.models.user import User
from app.schemas.learner_document import (
    LearnerDocumentCreate,
    LearnerDocumentListResponse,
    LearnerDocumentResponse,
    LearnerDocumentStatusUpdate,
)


router = APIRouter(prefix="/learner-documents", tags=["Learner Documents"])

DOCUMENT_STATUSES = {"pending", "verified", "rejected"}


@router.post(
    "",
    response_model=LearnerDocumentResponse,
    status_code=status.HTTP_201_CREATED
)
def add_document(
    data: LearnerDocumentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    learner = db.query(Learner).filter(Learner.id == data.learner_id).first()
    if not learner:
        raise HTTPException(status_code=404, detail="Learner not found")

    document = LearnerDocument(**data.model_dump())
    db.add(document)
    db.commit()
    db.refresh(document)
    return document


@router.get("", response_model=LearnerDocumentListResponse)
def get_documents(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    documents = db.query(LearnerDocument).order_by(
        LearnerDocument.uploaded_at.desc()
    ).all()
    return {"items": documents, "total": len(documents)}


@router.get(
    "/learner/{learner_id}",
    response_model=LearnerDocumentListResponse
)
def get_learner_documents(
    learner_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    learner = db.query(Learner).filter(Learner.id == learner_id).first()
    if not learner:
        raise HTTPException(status_code=404, detail="Learner not found")

    documents = db.query(LearnerDocument).filter(
        LearnerDocument.learner_id == learner_id
    ).order_by(LearnerDocument.uploaded_at.desc()).all()
    return {"items": documents, "total": len(documents)}


@router.put("/{document_id}/status", response_model=LearnerDocumentResponse)
def update_document_status(
    document_id: int,
    data: LearnerDocumentStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    if data.status not in DOCUMENT_STATUSES:
        raise HTTPException(
            status_code=400,
            detail=f"Status must be one of: {', '.join(sorted(DOCUMENT_STATUSES))}"
        )

    document = db.query(LearnerDocument).filter(
        LearnerDocument.id == document_id
    ).first()
    if not document:
        raise HTTPException(status_code=404, detail="Learner document not found")

    document.status = data.status
    document.remarks = data.remarks
    db.commit()
    db.refresh(document)
    return document
