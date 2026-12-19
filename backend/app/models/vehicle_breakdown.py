
from datetime import datetime

from sqlalchemy import Integer, String, Text, DateTime, ForeignKey, func
from sqlalchemy.orm import Mapped, mapped_column

from app.database.connection import Base


class VehicleBreakdown(Base):
    __tablename__ = "vehicle_breakdowns"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)

    vehicle_id: Mapped[int] = mapped_column(
        ForeignKey("vehicles.id"),
        nullable=False
    )

    description: Mapped[str] = mapped_column(Text, nullable=False)

    reported_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )

    status: Mapped[str] = mapped_column(
        String(30),
        default="reported",
        nullable=False
    )
