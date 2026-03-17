from sqlalchemy import String, Integer, Float, Boolean, JSON, ForeignKey, DateTime
from sqlalchemy.orm import Mapped, mapped_column
from typing import Optional
from datetime import datetime, timezone
import uuid
from models.base import Base

class RequestLog(Base):
    __tablename__ = "request_logs"

    # We use string ID for request logs because we might generate them very quickly
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    
    timestamp: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), index=True)
    
    # Relationships (Store IDs directly rather than foreign key constraints for performance in high-volume logging)
    virtual_key_id: Mapped[uuid.UUID] = mapped_column(index=True)
    organization_id: Mapped[Optional[uuid.UUID]] = mapped_column(nullable=True, index=True)
    team_id: Mapped[Optional[uuid.UUID]] = mapped_column(nullable=True, index=True)
    provider: Mapped[str] = mapped_column(String(50), index=True)
    model: Mapped[str] = mapped_column(String(100), index=True)
    
    # Metrics
    prompt_tokens: Mapped[int] = mapped_column(Integer, default=0)
    completion_tokens: Mapped[int] = mapped_column(Integer, default=0)
    total_tokens: Mapped[int] = mapped_column(Integer, default=0)
    
    cost_usd: Mapped[float] = mapped_column(Float, default=0.0)
    latency_ms: Mapped[int] = mapped_column(Integer, default=0)
    
    # Status
    status_code: Mapped[int] = mapped_column(Integer)
    is_error: Mapped[bool] = mapped_column(Boolean, default=False)
    error_message: Mapped[str | None] = mapped_column(String, nullable=True) # Text equivalent in some DBs
    
    # Optional full metadata payload (e.g. usage dicts from provider)
    metadata_json: Mapped[dict | None] = mapped_column(JSON, nullable=True)
