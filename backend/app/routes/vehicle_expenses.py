from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import require_role
from app.database.connection import get_db
from app.models.user import User
from app.models.vehicle import Vehicle
from app.models.vehicle_expense import VehicleExpense
from app.schemas.vehicle_expense import (
    VehicleExpenseCreate,
    VehicleExpenseListResponse,
    VehicleExpenseResponse,
)


router = APIRouter(prefix="/vehicle-expenses", tags=["Vehicle Expenses"])


@router.post(
    "",
    response_model=VehicleExpenseResponse,
    status_code=status.HTTP_201_CREATED
)
def create_vehicle_expense(
    data: VehicleExpenseCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    vehicle = db.query(Vehicle).filter(Vehicle.id == data.vehicle_id).first()
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehicle not found")

    expense = VehicleExpense(**data.model_dump())
    db.add(expense)
    db.commit()
    db.refresh(expense)
    return expense


@router.get("", response_model=VehicleExpenseListResponse)
def get_vehicle_expenses(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    expenses = db.query(VehicleExpense).order_by(
        VehicleExpense.expense_date.desc(),
        VehicleExpense.created_at.desc()
    ).all()
    return {"items": expenses, "total": len(expenses)}


@router.get(
    "/vehicle/{vehicle_id}",
    response_model=VehicleExpenseListResponse
)
def get_vehicle_expense_history(
    vehicle_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    vehicle = db.query(Vehicle).filter(Vehicle.id == vehicle_id).first()
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehicle not found")

    expenses = db.query(VehicleExpense).filter(
        VehicleExpense.vehicle_id == vehicle_id
    ).order_by(VehicleExpense.expense_date.desc()).all()
    return {"items": expenses, "total": len(expenses)}
