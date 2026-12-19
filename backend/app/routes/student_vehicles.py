
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.core.dependencies import require_role
from app.models.user import User
from app.models.lesson import Lesson
from app.models.vehicle import Vehicle
from app.schemas.student_vehicle import StudentVehicleResponse


router = APIRouter(
    prefix="/student/vehicles",
    tags=["Student Vehicles"]
)


@router.get("", response_model=list[StudentVehicleResponse])
def get_my_vehicles(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("student"))
):
    if not current_user.learner_id:
        raise HTTPException(
            status_code=400,
            detail="Complete your student profile first"
        )

    lessons = db.query(Lesson).filter(
        Lesson.learner_id == current_user.learner_id
    ).all()

    vehicle_ids = list(set(
        lesson.vehicle_id for lesson in lessons
    ))

    vehicles = db.query(Vehicle).filter(
        Vehicle.id.in_(vehicle_ids)
    ).all() if vehicle_ids else []

    result = []

    for vehicle in vehicles:
        total_lessons = sum(
            1 for lesson in lessons
            if lesson.vehicle_id == vehicle.id
        )

        result.append({
            "vehicle_id": vehicle.id,
            "vehicle_number": vehicle.vehicle_number,
            "vehicle_type": vehicle.vehicle_type,
            "model": vehicle.model,
            "total_lessons": total_lessons
        })

    return result
