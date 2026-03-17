from sqlalchemy import String, Boolean
from sqlalchemy.orm import Mapped, mapped_column
from typing import Optional
from models.base import Base, UUIDMixin, TimestampMixin

class InstanceConfig(Base, UUIDMixin, TimestampMixin):
    """Stores global state for the KeyForge setup"""
    __tablename__ = "instance_config"

    setup_completed: Mapped[bool] = mapped_column(Boolean, default=False)
    company_name: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    
    # "org" or "agency"
    mode: Mapped[str] = mapped_column(String(50), default="org")
