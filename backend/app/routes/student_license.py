
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.core.dependencies import require_role
from app.models.user import User
from app.models.learner_license import LearnerLicense
from app.schemas.student_license import StudentLicenseResponse


router = APIRouter(
    prefix="/student",
    tags=["Student"]
)


@router.get(
    "/license",
    response_model=StudentLicenseResponse
)
def get_my_license(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("student"))
):
    if not current_user.learner_id:
        raise HTTPException(
            status_code=400,
            detail="Please complete your student profile first"
        )

    license_record = db.query(LearnerLicense).filter(
        LearnerLicense.learner_id == current_user.learner_id
    ).first()

    if not license_record:
        raise HTTPException(
            status_code=404,
            detail="No licence record found for your account"
        )

    return {
        "learner_id": current_user.learner_id,
        "learner_name": current_user.name,
        "application_date": license_record.application_date,
        "ll_number": license_record.ll_number,
        "ll_issue_date": license_record.ll_issue_date,
        "ll_expiry_date": license_record.ll_expiry_date,
        "driving_test_date": license_record.driving_test_date,
        "driving_license_number": license_record.driving_license_number,
        "status": license_record.status,
        "notes": license_record.notes
    }
