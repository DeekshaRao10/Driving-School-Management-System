from datetime import datetime, timezone
from decimal import Decimal, ROUND_HALF_UP
from io import BytesIO
from xml.sax.saxutils import escape

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import (
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.invoice import Invoice
from app.models.learner import Learner
from app.models.payment import Payment


def calculate_gst(subtotal: Decimal) -> tuple[Decimal, Decimal]:
    rate = Decimal(str(settings.GST_RATE_PERCENT)).quantize(Decimal("0.01"))
    gst_amount = (subtotal * rate / Decimal("100")).quantize(
        Decimal("0.01"), rounding=ROUND_HALF_UP
    )
    return rate, gst_amount


def create_invoice(db: Session, payment: Payment, learner: Learner) -> Invoice:
    invoice = db.query(Invoice).filter(
        Invoice.payment_id == payment.id
    ).first()
    if invoice:
        return invoice

    issued_at = datetime.now(timezone.utc)
    invoice = Invoice(
        payment_id=payment.id,
        invoice_number=f"DS-{issued_at:%Y}-{payment.id:06d}",
        learner_name=learner.name,
        learner_email=learner.email,
        learner_address=learner.address,
        business_name=settings.BUSINESS_NAME,
        business_gstin=settings.BUSINESS_GSTIN or None,
        business_address=settings.BUSINESS_ADDRESS or None,
        subtotal=payment.amount,
        gst_rate=payment.gst_rate,
        gst_amount=payment.gst_amount,
        total_amount=payment.total_amount,
        issued_at=issued_at,
    )
    db.add(invoice)
    db.flush()
    return invoice


def render_invoice_pdf(invoice: Invoice, payment: Payment) -> bytes:
    output = BytesIO()
    document = SimpleDocTemplate(
        output,
        pagesize=A4,
        rightMargin=20 * mm,
        leftMargin=20 * mm,
        topMargin=18 * mm,
        bottomMargin=18 * mm,
        title=f"Tax Invoice {invoice.invoice_number}",
    )
    styles = getSampleStyleSheet()
    def safe(value):
        return escape(str(value or "")).replace("\n", "<br/>")
    elements = [
        Paragraph(
            "TAX INVOICE" if invoice.gst_rate > 0 else "PAYMENT RECEIPT",
            styles["Title"],
        ),
        Paragraph(safe(invoice.business_name), styles["Heading2"]),
    ]
    if invoice.business_address:
        elements.append(Paragraph(safe(invoice.business_address), styles["Normal"]))
    if invoice.business_gstin:
        elements.append(Paragraph(f"GSTIN: {safe(invoice.business_gstin)}", styles["Normal"]))
    elements.extend([
        Spacer(1, 8 * mm),
        Paragraph(f"Invoice number: {safe(invoice.invoice_number)}", styles["Normal"]),
        Paragraph(
            f"Issued: {invoice.issued_at:%d %b %Y %H:%M UTC}",
            styles["Normal"],
        ),
        Spacer(1, 4 * mm),
        Paragraph("Bill to", styles["Heading3"]),
        Paragraph(safe(invoice.learner_name), styles["Normal"]),
    ])
    if invoice.learner_email:
        elements.append(Paragraph(safe(invoice.learner_email), styles["Normal"]))
    if invoice.learner_address:
        elements.append(Paragraph(safe(invoice.learner_address), styles["Normal"]))

    gst_label = f"GST ({invoice.gst_rate:.2f}%)"
    rows = [
        ["Description", "Amount (INR)"],
        ["Driving school course / lessons", f"{invoice.subtotal:.2f}"],
        [gst_label, f"{invoice.gst_amount:.2f}"],
        ["Total paid", f"{invoice.total_amount:.2f}"],
    ]
    table = Table(rows, colWidths=[120 * mm, 45 * mm], hAlign="LEFT")
    table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#183153")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("ALIGN", (1, 0), (1, -1), "RIGHT"),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTNAME", (0, -1), (-1, -1), "Helvetica-Bold"),
        ("BACKGROUND", (0, -1), (-1, -1), colors.HexColor("#eaf1f8")),
        ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#cbd5e1")),
        ("TOPPADDING", (0, 0), (-1, -1), 8),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
    ]))
    elements.extend([
        Spacer(1, 8 * mm),
        table,
        Spacer(1, 6 * mm),
        Paragraph(
            f"Payment method: {safe(payment.payment_method)}"
            + (
                f" | Razorpay payment ID: {safe(payment.razorpay_payment_id)}"
                if payment.razorpay_payment_id else ""
            ),
            styles["Normal"],
        ),
        Spacer(1, 10 * mm),
        Paragraph("Thank you for your payment.", styles["Normal"]),
    ])
    document.build(elements)
    return output.getvalue()
