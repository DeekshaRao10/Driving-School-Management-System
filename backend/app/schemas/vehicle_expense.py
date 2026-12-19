from datetime import date, datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field


class VehicleExpenseCreate(BaseModel):
    vehicle_id: int
    expense_type: str
    amount: Decimal = Field(gt=0)
    description: str
    expense_date: date


class VehicleExpenseResponse(BaseModel):
    id: int
    vehicle_id: int
    expense_type: str
    amount: Decimal
    description: str
    expense_date: date
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class VehicleExpenseListResponse(BaseModel):
    items: list[VehicleExpenseResponse]
    total: int
