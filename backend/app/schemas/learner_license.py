
from datetime import date
from pydantic import BaseModel, ConfigDict


class LearnerLicenseCreate(BaseModel):
    learner_id: int
    application_date: date | None = None
    ll_number: str | None = None
    ll_issue_date: date | None = None
    ll_expiry_date: date | None = None
    driving_test_date: date | None = None
    driving_license_number: str | None = None
    status: str = "not_applied"
    notes: str | None = None


class LearnerLicenseUpdate(BaseModel):
    application_date: date | None = None
    ll_number: str | None = None
    ll_issue_date: date | None = None
    ll_expiry_date: date | None = None
    driving_test_date: date | None = None
    driving_license_number: str | None = None
    status: str | None = None
    notes: str | None = None


class LearnerLicenseResponse(BaseModel):
    id: int
    learner_id: int
    application_date: date | None
    ll_number: str | None
    ll_issue_date: date | None
    ll_expiry_date: date | None
    driving_test_date: date | None
    driving_license_number: str | None
    status: str
    notes: str | None

    model_config = ConfigDict(from_attributes=True)


class LearnerLicenseListResponse(BaseModel):
    items: list[LearnerLicenseResponse]
    total: int
