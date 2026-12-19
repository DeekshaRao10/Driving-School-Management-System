
from pydantic import BaseModel


class StudentVehicleResponse(BaseModel):
    vehicle_id: int
    vehicle_number: str
    vehicle_type: str
    model: str
    total_lessons: int
