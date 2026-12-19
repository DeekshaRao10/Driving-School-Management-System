from pathlib import Path
from uuid import uuid4

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.dependencies import get_current_user, require_role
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
ALLOWED_DOCUMENTS = {
    ".pdf": ("application/pdf", b"%PDF-"),
    ".png": ("image/png", b"\x89PNG\r\n\x1a\n"),
    ".jpg": ("image/jpeg", b"\xff\xd8\xff"),
    ".jpeg": ("image/jpeg", b"\xff\xd8\xff"),
}
UPLOAD_BASE = Path(settings.UPLOAD_DIRECTORY)
if not UPLOAD_BASE.is_absolute():
    UPLOAD_BASE = Path(__file__).resolve().parents[2] / UPLOAD_BASE


def document_response(document: LearnerDocument):
    return {
        "id": document.id,
        "learner_id": document.learner_id,
        "document_type": document.document_type,
        "file_name": document.file_name,
        "file_url": (
            f"/api/v1/learner-documents/{document.id}/file"
            if document.file_path else None
        ),
        "status": document.status,
        "remarks": document.remarks,
        "uploaded_at": document.uploaded_at,
    }


def get_document_path(document: LearnerDocument) -> Path:
    if not document.file_path:
        raise HTTPException(status_code=404, detail="This record has no uploaded file")
    root = UPLOAD_BASE.resolve()
    path = (root / document.file_path).resolve()
    if root not in path.parents or not path.is_file():
        raise HTTPException(status_code=404, detail="Document file not found")
    return path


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
    return document_response(document)


@router.post(
    "/upload",
    response_model=LearnerDocumentResponse,
    status_code=status.HTTP_201_CREATED
)
async def upload_document(
    document_type: str = Form(..., min_length=1, max_length=100),
    file: UploadFile = File(...),
    learner_id: int | None = Form(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.role == "student":
        if not current_user.learner_id:
            raise HTTPException(status_code=400, detail="Student profile not found")
        if learner_id is not None and learner_id != current_user.learner_id:
            raise HTTPException(status_code=403, detail="Cannot upload for another learner")
        target_learner_id = current_user.learner_id
    elif current_user.role == "admin":
        if learner_id is None:
            raise HTTPException(status_code=422, detail="learner_id is required for admin uploads")
        target_learner_id = learner_id
    else:
        raise HTTPException(status_code=403, detail="Not permitted to upload documents")

    learner = db.query(Learner).filter(Learner.id == target_learner_id).first()
    if not learner:
        raise HTTPException(status_code=404, detail="Learner not found")

    original_name = Path((file.filename or "").replace("\\", "/")).name
    extension = Path(original_name).suffix.lower()
    document_format = ALLOWED_DOCUMENTS.get(extension)
    if not original_name or not document_format:
        raise HTTPException(status_code=400, detail="Upload a PDF, PNG, or JPEG file")
    if not document_type.strip():
        raise HTTPException(status_code=400, detail="Document type cannot be empty")

    content = await file.read(settings.MAX_DOCUMENT_SIZE_BYTES + 1)
    if len(content) > settings.MAX_DOCUMENT_SIZE_BYTES:
        limit_mb = settings.MAX_DOCUMENT_SIZE_BYTES / (1024 * 1024)
        raise HTTPException(
            status_code=413,
            detail=f"Document exceeds the {limit_mb:g} MB limit",
        )
    mime_type, signature = document_format
    if file.content_type != mime_type or not content.startswith(signature):
        raise HTTPException(status_code=400, detail="File content does not match its format")

    stored_name = f"{uuid4().hex}{extension}"
    relative_path = Path("documents") / stored_name
    destination = UPLOAD_BASE / relative_path
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_bytes(content)
    document = LearnerDocument(
        learner_id=target_learner_id,
        document_type=document_type.strip(),
        file_name=original_name,
        file_path=relative_path.as_posix(),
    )
    db.add(document)
    try:
        db.commit()
    except Exception:
        db.rollback()
        destination.unlink(missing_ok=True)
        raise
    db.refresh(document)
    return document_response(document)


@router.get("", response_model=LearnerDocumentListResponse)
def get_documents(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    documents = db.query(LearnerDocument).order_by(
        LearnerDocument.uploaded_at.desc()
    ).all()
    return {"items": [document_response(item) for item in documents], "total": len(documents)}


@router.get(
    "/learner/{learner_id}",
    response_model=LearnerDocumentListResponse
)
def get_learner_documents(
    learner_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    learner = db.query(Learner).filter(Learner.id == learner_id).first()
    if not learner:
        raise HTTPException(status_code=404, detail="Learner not found")

    if current_user.role != "admin" and (
        current_user.role != "student" or current_user.learner_id != learner_id
    ):
        raise HTTPException(status_code=403, detail="Cannot access another learner's documents")

    documents = db.query(LearnerDocument).filter(
        LearnerDocument.learner_id == learner_id
    ).order_by(LearnerDocument.uploaded_at.desc()).all()
    return {"items": [document_response(item) for item in documents], "total": len(documents)}


@router.get("/{document_id}/file")
def download_document(
    document_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    document = db.query(LearnerDocument).filter(
        LearnerDocument.id == document_id
    ).first()
    if not document:
        raise HTTPException(status_code=404, detail="Learner document not found")
    if current_user.role != "admin" and (
        current_user.role != "student" or current_user.learner_id != document.learner_id
    ):
        raise HTTPException(status_code=403, detail="Cannot access this document")
    path = get_document_path(document)
    media_type = ALLOWED_DOCUMENTS[path.suffix.lower()][0]
    return FileResponse(path, filename=document.file_name, media_type=media_type)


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
    return document_response(document)
