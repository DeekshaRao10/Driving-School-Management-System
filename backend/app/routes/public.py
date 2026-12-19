from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.models.course import Course
from app.models.instructor import Instructor
from app.models.vehicle import Vehicle
from app.schemas.public import (
    PublicCourseListResponse,
    PublicInfoResponse,
)

router = APIRouter(tags=["Public"])


def _course_details(name: str) -> tuple[str, list[str]]:
    normalized_name = name.casefold()

    if "two-wheeler" in normalized_name or "scooter" in normalized_name:
        return "scooter", [
            "Scooter provided for all lessons",
            "Road signs & traffic rules class",
        ]
    if "refresher" in normalized_name:
        return "car", [
            "60-min focused driving session",
            "For licence holders regaining confidence",
        ]
    if "licence" in normalized_name:
        return "car", [
            "Everything in Car Learner",
            "Learner & permanent licence form help",
            "RTO driving test booking",
            "School car on test day",
        ]
    if "car" in normalized_name:
        return "car", [
            "Home pick-up in Pune",
            "Dual-control car & theory classes",
            "4 simulator sessions",
        ]
    return "car", []


@router.get("/public/info", response_model=PublicInfoResponse)
def get_public_info(db: Session = Depends(get_db)):
    car_types = ("car", "four-wheeler", "four wheeler")
    scooter_types = ("scooter", "two-wheeler", "two wheeler", "bike", "motorcycle")

    return {
        "cars": db.query(Vehicle).filter(
            func.lower(Vehicle.vehicle_type).in_(car_types)
        ).count(),
        "scooters": db.query(Vehicle).filter(
            func.lower(Vehicle.vehicle_type).in_(scooter_types)
        ).count(),
        "instructors": db.query(Instructor).count(),
        "courses": db.query(Course).count(),
        "lesson_hours": "06:00–20:00",
    }


@router.get("/public/courses", response_model=PublicCourseListResponse)
def get_public_courses(db: Session = Depends(get_db)):
    courses = db.query(Course).order_by(Course.id).all()
    items = []

    for course in courses:
        vehicle_type, inclusions = _course_details(course.name)
        items.append({
            "id": course.id,
            "name": course.name,
            "fee": course.fee,
            "total_lessons": course.total_lessons,
            "lesson_duration": course.lesson_duration,
            "vehicle_type": vehicle_type,
            "inclusions": inclusions,
        })

    return {"items": items, "total": len(items)}
