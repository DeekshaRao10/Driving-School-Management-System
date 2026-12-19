
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.core.dependencies import require_role
from app.models.user import User
from app.models.vehicle import Vehicle
from app.models.vehicle_breakdown import VehicleBreakdown
from app.schemas.vehicle_breakdown import (
    VehicleBreakdownCreate,
    VehicleBreakdownResponse,
    VehicleBreakdownListResponse
)


router = APIRouter(
    prefix="/vehicle-breakdowns",
    tags=["Vehicle Breakdowns"]
)


@router.get("", response_model=VehicleBreakdownListResponse)
def get_breakdowns(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    breakdowns = db.query(VehicleBreakdown).order_by(
        VehicleBreakdown.reported_at.desc()
    ).all()

    return {
        "items": breakdowns,
        "total": len(breakdowns)
    }


@router.post(
    "",
    response_model=VehicleBreakdownResponse,
    status_code=status.HTTP_201_CREATED
)
def report_breakdown(
    breakdown_data: VehicleBreakdownCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    vehicle = db.query(Vehicle).filter(
        Vehicle.id == breakdown_data.vehicle_id
    ).first()

    if not vehicle:
        raise HTTPException(
            status_code=404,
            detail="Vehicle not found"
        )

    if vehicle.status == "maintenance":
        raise HTTPException(
            status_code=400,
            detail="Vehicle is already under maintenance"
        )

    vehicle.status = "maintenance"

    breakdown = VehicleBreakdown(**breakdown_data.model_dump())

    db.add(breakdown)
    db.commit()
    db.refresh(breakdown)

    return breakdown


@router.put("/{breakdown_id}/resolve", response_model=VehicleBreakdownResponse)
def resolve_breakdown(
    breakdown_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    breakdown = db.query(VehicleBreakdown).filter(
        VehicleBreakdown.id == breakdown_id
    ).first()

    if not breakdown:
        raise HTTPException(
            status_code=404,
            detail="Breakdown record not found"
        )

    if breakdown.status == "resolved":
        raise HTTPException(
            status_code=400,
            detail="This breakdown is already resolved"
        )

    vehicle = db.query(Vehicle).filter(
        Vehicle.id == breakdown.vehicle_id
    ).first()

    if not vehicle:
        raise HTTPException(
            status_code=404,
            detail="Vehicle not found"
        )

    breakdown.status = "resolved"

    other_open_breakdowns = db.query(VehicleBreakdown).filter(
        VehicleBreakdown.vehicle_id == vehicle.id,
        VehicleBreakdown.status == "reported",
        VehicleBreakdown.id != breakdown.id
    ).count()

    if other_open_breakdowns == 0:
        vehicle.status = "available"

    db.commit()
    db.refresh(breakdown)

    return breakdown


@router.get(
    "/vehicle/{vehicle_id}/history",
    response_model=VehicleBreakdownListResponse
)
def get_vehicle_maintenance_history(
    vehicle_id: int,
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

    history = db.query(VehicleBreakdown).filter(
        VehicleBreakdown.vehicle_id == vehicle_id
    ).order_by(
        VehicleBreakdown.reported_at.desc()
    ).all()

    return {
        "items": history,
        "total": len(history)
    }
