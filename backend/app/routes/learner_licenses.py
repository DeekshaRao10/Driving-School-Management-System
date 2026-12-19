
from datetime import timedelta

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.core.dependencies import require_role
from app.models.user import User
from app.models.learner import Learner
from app.models.learner_license import LearnerLicense
from app.schemas.learner_license import (
    LearnerLicenseCreate,
    LearnerLicenseUpdate,
    LearnerLicenseResponse,
    LearnerLicenseListResponse
)


router = APIRouter(
    prefix="/learner-licenses",
    tags=["Learner Licences"]
)


def validate_license_dates(data):
    application_date = data.get("application_date")
    issue_date = data.get("ll_issue_date")
    expiry_date = data.get("ll_expiry_date")
    test_date = data.get("driving_test_date")

    if issue_date and expiry_date and expiry_date <= issue_date:
        raise HTTPException(
            status_code=400,
            detail="LL expiry date must be after issue date"
        )

    if test_date and not issue_date:
        raise HTTPException(
            status_code=400,
            detail="LL issue date is required before scheduling a driving test"
        )

    if test_date and issue_date:
        if test_date < issue_date + timedelta(days=30):
            raise HTTPException(
                status_code=400,
                detail="Driving test must be at least 30 days after LL issue date"
            )

    if test_date and expiry_date and test_date > expiry_date:
        raise HTTPException(
            status_code=400,
            detail="Driving test cannot be scheduled after LL expiry"
        )

    if application_date and issue_date and issue_date < application_date:
        raise HTTPException(
            status_code=400,
            detail="LL issue date cannot be before application date"
        )


@router.get("", response_model=LearnerLicenseListResponse)
def get_all_licenses(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    licenses = db.query(LearnerLicense).order_by(
        LearnerLicense.id.desc()
    ).all()

    return {"items": licenses, "total": len(licenses)}


@router.post(
    "",
    response_model=LearnerLicenseResponse,
    status_code=status.HTTP_201_CREATED
)
def create_license(
    license_data: LearnerLicenseCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    learner = db.query(Learner).filter(
        Learner.id == license_data.learner_id
    ).first()

    if not learner:
        raise HTTPException(status_code=404, detail="Learner not found")

    existing = db.query(LearnerLicense).filter(
        LearnerLicense.learner_id == license_data.learner_id
    ).first()

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Licence record already exists for this learner"
        )

    data = license_data.model_dump()
    validate_license_dates(data)

    license_record = LearnerLicense(**data)

    db.add(license_record)
    db.commit()
    db.refresh(license_record)

    return license_record


@router.put("/{license_id}", response_model=LearnerLicenseResponse)
def update_license(
    license_id: int,
    license_data: LearnerLicenseUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    license_record = db.query(LearnerLicense).filter(
        LearnerLicense.id == license_id
    ).first()

    if not license_record:
        raise HTTPException(status_code=404, detail="Licence record not found")

    update_data = license_data.model_dump(exclude_unset=True)

    final_data = {
        "application_date": license_record.application_date,
        "ll_issue_date": license_record.ll_issue_date,
        "ll_expiry_date": license_record.ll_expiry_date,
        "driving_test_date": license_record.driving_test_date
    }

    final_data.update(update_data)
    validate_license_dates(final_data)

    for key, value in update_data.items():
        setattr(license_record, key, value)

    db.commit()
    db.refresh(license_record)

    return license_record
