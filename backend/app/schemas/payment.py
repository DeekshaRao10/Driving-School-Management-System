from datetime import datetime
from decimal import Decimal
from pydantic import BaseModel, ConfigDict, Field


class PaymentCreate(BaseModel):
    learner_id: int
    amount: Decimal = Field(gt=0)
    payment_method: str
    status: str = "paid"


class PaymentResponse(BaseModel):
    id: int
    learner_id: int
    amount: Decimal
    gst_rate: Decimal
    gst_amount: Decimal
    total_amount: Decimal
    payment_method: str
    payment_date: datetime
    status: str

    model_config = ConfigDict(from_attributes=True)


class PaymentListResponse(BaseModel):
    items: list[PaymentResponse]
    total: int