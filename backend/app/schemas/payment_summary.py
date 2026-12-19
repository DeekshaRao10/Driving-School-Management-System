from decimal import Decimal
from pydantic import BaseModel


class PaymentSummaryResponse(BaseModel):
    learner_id: int
    learner_name: str
    course_name: str
    total_fee: Decimal
    total_paid: Decimal
    outstanding_balance: Decimal