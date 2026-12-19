from decimal import Decimal
from pydantic import BaseModel


class DashboardResponse(BaseModel):
    total_learners: int
    total_courses: int
    total_instructors: int
    total_vehicles: int
    total_lessons: int
    total_payments: int
    total_revenue: Decimal
    active_learners: int
    scheduled_lessons: int