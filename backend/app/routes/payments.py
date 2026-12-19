
from decimal import Decimal
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import Response
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.core.config import settings
from app.core.dependencies import require_role
from app.models.user import User
from app.models.payment import Payment
from app.models.learner import Learner
from app.models.lesson import Lesson
from app.schemas.payment import (
    PaymentCreate,
    PaymentResponse,
    PaymentListResponse
)
from app.schemas.payment_summary import PaymentSummaryResponse
from app.schemas.razorpay import (
    RazorpayOrderCreate,
    RazorpayOrderResponse,
    RazorpayVerification,
    RazorpayVerificationResponse,
)
from app.services.invoices import (
    calculate_gst,
    create_invoice,
    render_invoice_pdf,
)
from app.services.razorpay import (
    create_order,
    get_test_key_id,
    verify_checkout_signature,
)


router = APIRouter(prefix="/payments", tags=["Payments"])


def calculate_payment_summary(learner: Learner, db: Session):
    course = learner.course

    paid_payments = db.query(Payment.amount).filter(
        Payment.learner_id == learner.id,
        Payment.status == "paid"
    ).all()

    total_paid = sum(
        (payment[0] for payment in paid_payments),
        Decimal("0.00")
    )

    if course.total_lessons is None:
        completed_lessons = db.query(Lesson).filter(
            Lesson.learner_id == learner.id,
            Lesson.status.in_(["completed", "late_cancelled"])
        ).count()

        total_fee = Decimal("700.00") * completed_lessons
    else:
        total_fee = course.fee

    outstanding_balance = max(
        total_fee - total_paid,
        Decimal("0.00")
    )

    return {
        "learner_id": learner.id,
        "learner_name": learner.name,
        "course_name": course.name,
        "total_fee": total_fee,
        "total_paid": total_paid,
        "outstanding_balance": outstanding_balance
    }


@router.get("", response_model=PaymentListResponse)
def get_payments(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    payments = db.query(Payment).order_by(
        Payment.payment_date.desc()
    ).all()

    return {"items": payments, "total": len(payments)}


@router.post(
    "",
    response_model=PaymentResponse,
    status_code=status.HTTP_201_CREATED
)
def create_payment(
    payment_data: PaymentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    learner = db.query(Learner).filter(
        Learner.id == payment_data.learner_id
    ).first()

    if not learner:
        raise HTTPException(
            status_code=404,
            detail="Learner not found"
        )

    gst_rate, gst_amount = calculate_gst(payment_data.amount)
    payment = Payment(
        **payment_data.model_dump(),
        gst_rate=gst_rate,
        gst_amount=gst_amount,
        total_amount=payment_data.amount + gst_amount,
    )

    db.add(payment)
    db.commit()
    db.refresh(payment)
    if payment.status == "paid":
        invoice = create_invoice(db, payment, learner)
        db.commit()
        db.refresh(invoice)

    return payment


@router.post(
    "/razorpay/order",
    response_model=RazorpayOrderResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_student_razorpay_order(
    data: RazorpayOrderCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("student")),
):
    if not current_user.learner_id:
        raise HTTPException(status_code=400, detail="Student profile not found")
    learner = db.query(Learner).filter(
        Learner.id == current_user.learner_id
    ).with_for_update().first()
    if not learner:
        raise HTTPException(status_code=404, detail="Student profile not found")

    summary = calculate_payment_summary(learner, db)
    if data.amount > summary["outstanding_balance"]:
        raise HTTPException(
            status_code=400,
            detail="Payment amount cannot exceed the outstanding balance",
        )

    pending_orders = db.query(Payment).filter(
        Payment.learner_id == learner.id,
        Payment.status == "pending",
        Payment.razorpay_order_id.isnot(None),
    ).order_by(Payment.id.desc()).with_for_update().all()
    if pending_orders:
        if len(pending_orders) > 1:
            raise HTTPException(
                status_code=409,
                detail="Multiple payment checkouts are pending; contact the school administrator.",
            )
        pending = pending_orders[0]
        if pending.amount != data.amount:
            raise HTTPException(
                status_code=409,
                detail="Finish the pending checkout using the same payment amount before changing it.",
            )
        return {
            "order_id": pending.razorpay_order_id,
            "amount": int(pending.total_amount * 100),
            "currency": "INR",
            "key_id": get_test_key_id(),
            "gst_amount": pending.gst_amount,
            "total_amount": pending.total_amount,
        }

    gst_rate, gst_amount = calculate_gst(data.amount)
    total_amount = data.amount + gst_amount
    order = create_order(total_amount, f"DS{learner.id}{uuid4().hex[:16]}")
    payment = Payment(
        learner_id=learner.id,
        amount=data.amount,
        gst_rate=gst_rate,
        gst_amount=gst_amount,
        total_amount=total_amount,
        payment_method="razorpay",
        status="pending",
        razorpay_order_id=order["id"],
    )
    db.add(payment)
    db.commit()
    return {
        "order_id": order["id"],
        "amount": order["amount"],
        "currency": order["currency"],
        "key_id": settings.RAZORPAY_KEY_ID,
        "gst_amount": gst_amount,
        "total_amount": total_amount,
    }


@router.post(
    "/razorpay/verify",
    response_model=RazorpayVerificationResponse,
)
def verify_student_razorpay_payment(
    data: RazorpayVerification,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("student")),
):
    if not current_user.learner_id:
        raise HTTPException(status_code=400, detail="Student profile not found")
    payment = db.query(Payment).filter(
        Payment.razorpay_order_id == data.razorpay_order_id,
        Payment.learner_id == current_user.learner_id,
    ).with_for_update().first()
    if not payment:
        raise HTTPException(status_code=404, detail="Razorpay order not found")

    if not verify_checkout_signature(
        data.razorpay_order_id,
        data.razorpay_payment_id,
        data.razorpay_signature,
    ):
        raise HTTPException(status_code=400, detail="Invalid Razorpay payment signature")

    if payment.status == "paid":
        if payment.razorpay_payment_id != data.razorpay_payment_id:
            raise HTTPException(status_code=409, detail="Order was already paid")
        invoice = create_invoice(
            db, payment, db.query(Learner).filter(
                Learner.id == payment.learner_id
            ).one()
        )
        db.commit()
        db.refresh(payment)
        db.refresh(invoice)
        return {"payment": payment, "invoice_number": invoice.invoice_number}

    if payment.status != "pending":
        raise HTTPException(
            status_code=409,
            detail="This payment order is no longer pending",
        )

    payment.status = "paid"
    payment.razorpay_payment_id = data.razorpay_payment_id
    learner = db.query(Learner).filter(Learner.id == payment.learner_id).one()
    invoice = create_invoice(db, payment, learner)
    db.commit()
    db.refresh(payment)
    db.refresh(invoice)
    return {"payment": payment, "invoice_number": invoice.invoice_number}


def receipt_response(payment_id: int, db: Session, current_user: User) -> Response:
    payment = db.query(Payment).filter(Payment.id == payment_id).first()
    if not payment:
        raise HTTPException(status_code=404, detail="Payment not found")
    if current_user.role == "student" and current_user.learner_id != payment.learner_id:
        raise HTTPException(status_code=403, detail="Cannot download another learner's receipt")
    if payment.status != "paid":
        raise HTTPException(status_code=404, detail="Receipt is available after payment")
    learner = db.query(Learner).filter(Learner.id == payment.learner_id).first()
    if not learner:
        raise HTTPException(status_code=404, detail="Learner not found")
    invoice = create_invoice(db, payment, learner)
    db.commit()
    pdf = render_invoice_pdf(invoice, payment)
    return Response(
        content=pdf,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'attachment; filename="{invoice.invoice_number}.pdf"'
        },
    )


@router.get("/{payment_id}/receipt.pdf")
def download_admin_payment_receipt(
    payment_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin")),
):
    return receipt_response(payment_id, db, current_user)


@router.get("/student/{payment_id}/receipt.pdf")
def download_student_payment_receipt(
    payment_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("student")),
):
    return receipt_response(payment_id, db, current_user)


@router.get("/summaries", response_model=list[PaymentSummaryResponse])
def get_all_payment_summaries(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    learners = db.query(Learner).order_by(Learner.name).all()

    summaries = []

    for learner in learners:
        summaries.append(calculate_payment_summary(learner, db))

    return summaries


@router.get("/{learner_id}/summary", response_model=PaymentSummaryResponse)
def get_learner_payment_summary(
    learner_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    learner = db.query(Learner).filter(
        Learner.id == learner_id
    ).first()

    if not learner:
        raise HTTPException(
            status_code=404,
            detail="Learner not found"
        )

    return calculate_payment_summary(learner, db)
