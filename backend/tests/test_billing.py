import hashlib
import hmac
import os
import unittest
from datetime import datetime, timezone
from decimal import Decimal

os.environ.setdefault("DATABASE_URL", "sqlite://")
os.environ.setdefault("JWT_SECRET_KEY", "unit-test-secret")

from app.core.config import settings
from app.models.invoice import Invoice
from app.models.payment import Payment
from app.services.invoices import calculate_gst, render_invoice_pdf
from app.services.razorpay import verify_checkout_signature


class BillingTests(unittest.TestCase):
    def test_gst_rounds_to_two_decimal_places(self):
        previous_rate = settings.GST_RATE_PERCENT
        settings.GST_RATE_PERCENT = 18
        try:
            rate, tax = calculate_gst(Decimal("100.05"))
        finally:
            settings.GST_RATE_PERCENT = previous_rate

        self.assertEqual(rate, Decimal("18.00"))
        self.assertEqual(tax, Decimal("18.01"))

    def test_razorpay_signature_is_checked_against_order_and_payment(self):
        previous_secret = settings.RAZORPAY_KEY_SECRET
        settings.RAZORPAY_KEY_SECRET = "test-secret"
        message = b"order_123|pay_123"
        signature = hmac.new(
            b"test-secret", message, hashlib.sha256
        ).hexdigest()
        try:
            self.assertTrue(
                verify_checkout_signature("order_123", "pay_123", signature)
            )
            self.assertFalse(
                verify_checkout_signature("order_123", "pay_other", signature)
            )
        finally:
            settings.RAZORPAY_KEY_SECRET = previous_secret

    def test_paid_invoice_renders_as_downloadable_pdf(self):
        invoice = Invoice(
            payment_id=1,
            invoice_number="DS-2026-000001",
            learner_name="Test Learner",
            learner_email="learner@example.test",
            learner_address=None,
            business_name="Test Driving School",
            business_gstin=None,
            business_address=None,
            subtotal=Decimal("100.00"),
            gst_rate=Decimal("18.00"),
            gst_amount=Decimal("18.00"),
            total_amount=Decimal("118.00"),
            issued_at=datetime.now(timezone.utc),
        )
        payment = Payment(
            id=1,
            learner_id=1,
            amount=Decimal("100.00"),
            gst_rate=Decimal("18.00"),
            gst_amount=Decimal("18.00"),
            total_amount=Decimal("118.00"),
            payment_method="razorpay",
            status="paid",
        )

        pdf = render_invoice_pdf(invoice, payment)

        self.assertTrue(pdf.startswith(b"%PDF-"))
        self.assertGreater(len(pdf), 500)


if __name__ == "__main__":
    unittest.main()
