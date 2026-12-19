
from datetime import datetime
from pydantic import BaseModel, ConfigDict


class VehicleBreakdownCreate(BaseModel):
    vehicle_id: int
    description: str


class VehicleBreakdownResponse(BaseModel):
    id: int
    vehicle_id: int
    description: str
    reported_at: datetime
    status: str

    model_config = ConfigDict(from_attributes=True)


class VehicleBreakdownListResponse(BaseModel):
    items: list[VehicleBreakdownResponse]
    total: int
