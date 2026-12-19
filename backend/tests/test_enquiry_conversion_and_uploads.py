import asyncio
import os
import tempfile
import unittest
from io import BytesIO
from pathlib import Path
from decimal import Decimal
from unittest.mock import patch

os.environ.setdefault("DATABASE_URL", "sqlite://")
os.environ.setdefault("JWT_SECRET_KEY", "unit-test-secret")

from fastapi import HTTPException, UploadFile
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from starlette.datastructures import Headers

from app.core.security import verify_password
from app.core.config import settings
from app.database.connection import Base
from app.models.course import Course
from app.models.enquiry import Enquiry
from app.models.learner import Learner
from app.models.user import User
from app.routes import learner_documents
from app.routes.enquiries import update_enquiry_status
from app.routes.learner_documents import download_document, upload_document
from app.routes.payments import create_student_razorpay_order
from app.schemas.enquiry import EnquiryStatusUpdate
from app.schemas.razorpay import RazorpayOrderCreate


class EnquiryConversionAndUploadTests(unittest.TestCase):
    def setUp(self):
        self.engine = create_engine("sqlite://")
        Base.metadata.create_all(self.engine)
        self.session_factory = sessionmaker(bind=self.engine)
        self.db = self.session_factory()
        self.course = Course(
            name="Beginner",
            fee=15000,
            total_lessons=20,
            lesson_duration=60,
        )
        self.db.add(self.course)
        self.db.commit()
        self.admin = User(
            name="Admin",
            email="admin@example.test",
            phone="9000000000",
            hashed_password="hashed",
            role="admin",
        )

    def tearDown(self):
        self.db.close()
        Base.metadata.drop_all(self.engine)
        self.engine.dispose()

    def test_converting_enquiry_creates_linked_learner_and_student_login(self):
        enquiry = Enquiry(
            name="Learner One",
            phone="9111111111",
            email="learner@example.test",
            course_interest="Beginner",
            status="new",
        )
        self.db.add(enquiry)
        self.db.commit()
        self.db.refresh(enquiry)

        response = update_enquiry_status(
            enquiry.id,
            EnquiryStatusUpdate(status="converted", course_id=self.course.id),
            self.db,
            self.admin,
        )

        learner = self.db.query(Learner).filter(
            Learner.id == response.learner_id
        ).one()
        user = self.db.query(User).filter(User.learner_id == learner.id).one()
        self.assertEqual(response.status, "converted")
        self.assertEqual(learner.course_id, self.course.id)
        self.assertEqual(user.role, "student")
        self.assertTrue(verify_password(response.temporary_password, user.hashed_password))

        with self.assertRaises(HTTPException) as raised:
            update_enquiry_status(
                enquiry.id,
                EnquiryStatusUpdate(status="converted", course_id=self.course.id),
                self.db,
                self.admin,
            )
        self.assertEqual(raised.exception.status_code, 409)

    def test_student_upload_is_stored_and_only_owner_can_download(self):
        learner = Learner(
            name="Learner One",
            email="learner@example.test",
            phone="9111111111",
            course_id=self.course.id,
        )
        self.db.add(learner)
        self.db.commit()
        self.db.refresh(learner)
        student = User(
            name=learner.name,
            email=learner.email,
            phone=learner.phone,
            hashed_password="hashed",
            role="student",
            learner_id=learner.id,
        )
        file_content = b"%PDF-1.4\nsample document"
        upload = UploadFile(
            filename="licence.pdf",
            file=BytesIO(file_content),
            headers=Headers({"content-type": "application/pdf"}),
        )
        previous_upload_base = learner_documents.UPLOAD_BASE
        with tempfile.TemporaryDirectory() as upload_dir:
            learner_documents.UPLOAD_BASE = Path(upload_dir)
            try:
                document = asyncio.run(upload_document(
                    "Driving licence", upload, None, self.db, student
                ))
                response = download_document(document["id"], self.db, student)
                self.assertEqual(Path(response.path).read_bytes(), file_content)
                self.assertEqual(document["status"], "pending")

                another_student = User(
                    name="Other Learner",
                    email="other@example.test",
                    phone="9222222222",
                    hashed_password="hashed",
                    role="student",
                    learner_id=learner.id + 1,
                )
                with self.assertRaises(HTTPException) as raised:
                    download_document(document["id"], self.db, another_student)
                self.assertEqual(raised.exception.status_code, 403)
            finally:
                learner_documents.UPLOAD_BASE = previous_upload_base

    def test_pending_razorpay_order_is_reused_and_amount_cannot_change(self):
        learner = Learner(
            name="Learner One",
            email="learner@example.test",
            phone="9111111111",
            course_id=self.course.id,
        )
        self.db.add(learner)
        self.db.commit()
        self.db.refresh(learner)
        student = User(
            name=learner.name,
            email=learner.email,
            phone=learner.phone,
            hashed_password="hashed",
            role="student",
            learner_id=learner.id,
        )
        previous_key_id = settings.RAZORPAY_KEY_ID
        previous_key_secret = settings.RAZORPAY_KEY_SECRET
        settings.RAZORPAY_KEY_ID = "rzp_test_example"
        settings.RAZORPAY_KEY_SECRET = "test-secret"
        order_payload = {
            "id": "order_test_123",
            "amount": 118000,
            "currency": "INR",
        }
        try:
            with patch("app.routes.payments.create_order", return_value=order_payload) as create_order:
                first = create_student_razorpay_order(
                    RazorpayOrderCreate(amount=Decimal("1000.00")),
                    self.db,
                    student,
                )
                second = create_student_razorpay_order(
                    RazorpayOrderCreate(amount=Decimal("1000.00")),
                    self.db,
                    student,
                )
                self.assertEqual(first["order_id"], second["order_id"])
                create_order.assert_called_once()

                with self.assertRaises(HTTPException) as raised:
                    create_student_razorpay_order(
                        RazorpayOrderCreate(amount=Decimal("900.00")),
                        self.db,
                        student,
                    )
                self.assertEqual(raised.exception.status_code, 409)
        finally:
            settings.RAZORPAY_KEY_ID = previous_key_id
            settings.RAZORPAY_KEY_SECRET = previous_key_secret


if __name__ == "__main__":
    unittest.main()
