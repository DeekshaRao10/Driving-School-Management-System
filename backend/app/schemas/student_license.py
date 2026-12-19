
from datetime import date
from pydantic import BaseModel


class StudentLicenseResponse(BaseModel):
    learner_id: int
    learner_name: str
    application_date: date | None
    ll_number: str | None
    ll_issue_date: date | None
    ll_expiry_date: date | None
    driving_test_date: date | None
    driving_license_number: str | None
    status: str
    notes: str | None
