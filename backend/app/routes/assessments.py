
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.core.dependencies import require_approved_instructor
from app.models.user import User
from app.models.learner import Learner
from app.models.lesson import Lesson
from app.models.learner_assessment import LearnerAssessment
from app.schemas.learner_assessment import (
    LearnerAssessmentCreate,
    LearnerAssessmentResponse,
    LearnerAssessmentListResponse
)


router = APIRouter(
    prefix="/assessments",
    tags=["Learner Assessments"]
)


@router.post(
    "",
    response_model=LearnerAssessmentResponse,
    status_code=status.HTTP_201_CREATED
)
def create_assessment(
    assessment_data: LearnerAssessmentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_approved_instructor)
):
    if not current_user.instructor_id:
        raise HTTPException(
            status_code=400,
            detail="Complete your instructor profile first"
        )

    learner = db.query(Learner).filter(
        Learner.id == assessment_data.learner_id
    ).first()

    if not learner:
        raise HTTPException(status_code=404, detail="Learner not found")

    assigned_lesson = db.query(Lesson).filter(
        Lesson.learner_id == learner.id,
        Lesson.instructor_id == current_user.instructor_id
    ).first()

    if not assigned_lesson:
        raise HTTPException(
            status_code=403,
            detail="This learner is not assigned to you"
        )

    assessment = LearnerAssessment(
        **assessment_data.model_dump(),
        instructor_id=current_user.instructor_id
    )

    db.add(assessment)
    db.commit()
    db.refresh(assessment)

    return assessment


@router.get("", response_model=LearnerAssessmentListResponse)
def get_my_assessments(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_approved_instructor)
):
    assessments = db.query(LearnerAssessment).filter(
        LearnerAssessment.instructor_id == current_user.instructor_id
    ).order_by(
        LearnerAssessment.created_at.desc()
    ).all()

    return {
        "items": assessments,
        "total": len(assessments)
    }
