
from datetime import date
from decimal import Decimal
from pydantic import BaseModel


class StudentPaymentItem(BaseModel):
    id: int
    amount: Decimal
    gst_rate: Decimal
    gst_amount: Decimal
    total_amount: Decimal
    payment_method: str
    payment_date: date
    status: str

    class Config:
        from_attributes = True


class StudentPaymentOverviewResponse(BaseModel):
    total_fee: Decimal
    total_paid: Decimal
    outstanding_balance: Decimal
    payments: list[StudentPaymentItem]
