
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.core.dependencies import require_role
from app.models.user import User
from app.models.learner_assessment import LearnerAssessment
from app.schemas.learner_assessment import LearnerAssessmentListResponse


router = APIRouter(
    prefix="/student/assessments",
    tags=["Student Assessments"]
)


@router.get("", response_model=LearnerAssessmentListResponse)
def get_my_assessments(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("student"))
):
    if not current_user.learner_id:
        raise HTTPException(
            status_code=400,
            detail="Complete your student profile first"
        )

    assessments = db.query(LearnerAssessment).filter(
        LearnerAssessment.learner_id == current_user.learner_id
    ).order_by(
        LearnerAssessment.created_at.desc()
    ).all()

    return {
        "items": assessments,
        "total": len(assessments)
    }
