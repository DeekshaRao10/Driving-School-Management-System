
from app.models.course import Course
from app.models.learner import Learner
from app.models.instructor import Instructor
from app.models.vehicle import Vehicle
from app.models.lesson import Lesson
from app.models.payment import Payment
from app.models.user import User
from app.models.learner_license import LearnerLicense
from app.models.vehicle_breakdown import VehicleBreakdown
from app.models.learner_assessment import LearnerAssessment

__all__ = [
    "Course",
    "Learner",
    "Instructor",
    "Vehicle",
    "Lesson",
    "Payment",
    "User",
    "LearnerLicense",
    "VehicleBreakdown",
    "LearnerAssessment"
]
