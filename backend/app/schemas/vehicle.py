from pydantic import BaseModel, ConfigDict


class VehicleResponse(BaseModel):
    id: int
    vehicle_number: str
    vehicle_type: str
    model: str | None
    status: str

    model_config = ConfigDict(from_attributes=True)


class VehicleListResponse(BaseModel):
    items: list[VehicleResponse]
    total: int