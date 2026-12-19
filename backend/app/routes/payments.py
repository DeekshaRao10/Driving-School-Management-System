from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.models.payment import Payment
from app.models.learner import Learner
from app.schemas.payment import (
    PaymentCreate,
    PaymentResponse,
    PaymentListResponse
)

router = APIRouter(prefix="/payments", tags=["Payments"])


@router.get("", response_model=PaymentListResponse)
def get_payments(db: Session = Depends(get_db)):
    payments = db.query(Payment).order_by(
        Payment.payment_date.desc()
    ).all()

    return {
        "items": payments,
        "total": len(payments)
    }


@router.post(
    "",
    response_model=PaymentResponse,
    status_code=status.HTTP_201_CREATED
)
def create_payment(
    payment_data: PaymentCreate,
    db: Session = Depends(get_db)
):
    learner = db.query(Learner).filter(
        Learner.id == payment_data.learner_id
    ).first()

    if not learner:
        raise HTTPException(
            status_code=400,
            detail="Learner does not exist"
        )

    payment = Payment(**payment_data.model_dump())

    db.add(payment)
    db.commit()
    db.refresh(payment)

    return payment