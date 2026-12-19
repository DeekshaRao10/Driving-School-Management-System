from decimal import Decimal

from pydantic import BaseModel


class AdminReportResponse(BaseModel):
    total_learners: int
    total_instructors: int
    total_vehicles: int
    total_lessons: int
    completed_lessons: int
    scheduled_lessons: int
    total_enquiries: int
    new_enquiries: int
    total_revenue: Decimal
    total_vehicle_expenses: Decimal
    total_instructor_payments: Decimal
    pending_instructor_payments: Decimal
    pending_documents: int
