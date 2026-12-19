
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.database.connection import get_db
from app.core.dependencies import require_role
from app.models.user import User
from app.models.learner import Learner
from app.models.course import Course
from app.schemas.learner import (
    LearnerCreate,
    LearnerUpdate,
    LearnerResponse,
    LearnerListResponse
)

router = APIRouter(prefix="/learners", tags=["Learners"])


@router.get("", response_model=LearnerListResponse)
def get_learners(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    learners = db.query(Learner).order_by(Learner.id).all()
    return {"items": learners, "total": len(learners)}


@router.post("", response_model=LearnerResponse, status_code=status.HTTP_201_CREATED)
def create_learner(
    learner_data: LearnerCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    course = db.query(Course).filter(
        Course.id == learner_data.course_id
    ).first()

    if not course:
        raise HTTPException(status_code=400, detail="Selected course does not exist")

    learner = Learner(**learner_data.model_dump())
    db.add(learner)
    db.commit()
    db.refresh(learner)
    return learner


@router.get("/{learner_id}", response_model=LearnerResponse)
def get_learner(
    learner_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    learner = db.query(Learner).filter(Learner.id == learner_id).first()

    if not learner:
        raise HTTPException(status_code=404, detail="Learner not found")

    return learner


@router.put("/{learner_id}", response_model=LearnerResponse)
def update_learner(
    learner_id: int,
    learner_data: LearnerUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    learner = db.query(Learner).filter(Learner.id == learner_id).first()

    if not learner:
        raise HTTPException(status_code=404, detail="Learner not found")

    update_data = learner_data.model_dump(exclude_unset=True)

    if "course_id" in update_data:
        course = db.query(Course).filter(
            Course.id == update_data["course_id"]
        ).first()

        if not course:
            raise HTTPException(status_code=400, detail="Selected course does not exist")

    for key, value in update_data.items():
        setattr(learner, key, value)

    db.commit()
    db.refresh(learner)
    return learner


@router.delete("/{learner_id}")
def delete_learner(
    learner_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    learner = db.query(Learner).filter(Learner.id == learner_id).first()

    if not learner:
        raise HTTPException(status_code=404, detail="Learner not found")

    try:
        db.delete(learner)
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=400,
            detail="Cannot delete learner with existing lessons or payments"
        )

    return {"message": "Learner deleted successfully"}
