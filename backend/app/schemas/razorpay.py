from decimal import Decimal

from pydantic import BaseModel, Field

from app.schemas.payment import PaymentResponse


class RazorpayOrderCreate(BaseModel):
    amount: Decimal = Field(gt=0, max_digits=10, decimal_places=2)


class RazorpayOrderResponse(BaseModel):
    order_id: str
    amount: int
    currency: str
    key_id: str
    gst_amount: Decimal
    total_amount: Decimal


class RazorpayVerification(BaseModel):
    razorpay_order_id: str = Field(min_length=1, max_length=100)
    razorpay_payment_id: str = Field(min_length=1, max_length=100)
    razorpay_signature: str = Field(min_length=1, max_length=256)


class RazorpayVerificationResponse(BaseModel):
    payment: PaymentResponse
    invoice_number: str
