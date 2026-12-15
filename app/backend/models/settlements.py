from datetime import date, datetime, timezone
from typing import Any, Optional

from core.database import Base
from sqlalchemy import Boolean, Date, DateTime, Float, ForeignKey, Integer, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column


class Settlements(Base):
    __tablename__ = 'settlements'
    __table_args__ = {"extend_existing": True}

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True, nullable=False, autoincrement=True)
    settlement_no: Mapped[str] = mapped_column(String, nullable=False, unique=True)
    order_id: Mapped[int] = mapped_column(Integer, nullable=False, index=True)
    order_no: Mapped[Optional[str]] = mapped_column(String, nullable=True)
    period: Mapped[str] = mapped_column(String, nullable=False)
    gross_amount: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    commission_amount: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    net_amount: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    status: Mapped[str] = mapped_column(String, nullable=False)
    paid_on: Mapped[Optional[str]] = mapped_column(String, nullable=True)
    remark: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    created_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True, default=lambda: datetime.now(timezone.utc))
    updated_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))
