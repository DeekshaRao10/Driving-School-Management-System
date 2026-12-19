
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.core.dependencies import require_role
from app.models.user import User
from app.models.vehicle import Vehicle
from app.schemas.vehicle import VehicleResponse, VehicleListResponse


router = APIRouter(prefix="/vehicles", tags=["Vehicles"])


@router.get("", response_model=VehicleListResponse)
def get_vehicles(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    vehicles = db.query(Vehicle).order_by(Vehicle.id).all()

    return {
        "items": vehicles,
        "total": len(vehicles)
    }


@router.put("/{vehicle_id}/maintenance", response_model=VehicleResponse)
def update_vehicle_maintenance(
    vehicle_id: int,
    under_maintenance: bool,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    vehicle = db.query(Vehicle).filter(
        Vehicle.id == vehicle_id
    ).first()

    if not vehicle:
        raise HTTPException(
            status_code=404,
            detail="Vehicle not found"
        )

    if under_maintenance:
        vehicle.status = "maintenance"
    else:
        vehicle.status = "available"

    db.commit()
    db.refresh(vehicle)

    return vehicle
