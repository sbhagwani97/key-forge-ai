from sqlalchemy import String, Boolean, Float, Integer, JSON, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column
from typing import Optional
import uuid
from models.base import Base, UUIDMixin, TimestampMixin

class VirtualKey(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "virtual_keys"

    organization_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        ForeignKey("organizations.id"), nullable=True, index=True
    )
    team_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        ForeignKey("teams.id"), nullable=True, index=True
    )
    owner_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        ForeignKey("users.id"), nullable=True, index=True
    )

    alias: Mapped[str] = mapped_column(String(255), index=True)

    # Secure storage: We only store the prefix (e.g. sk-kf-ab12) and a hash of the full key
    key_prefix: Mapped[str] = mapped_column(String(50), unique=True, index=True)
    key_hash: Mapped[str] = mapped_column(String, unique=True, index=True)

    owner_type: Mapped[str] = mapped_column(String(50), default="user")  # "user", "team", "client"

    # Optional constraints
    rate_limit_rpm: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    rate_limit_tpm: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    max_budget_usd: Mapped[Optional[float]] = mapped_column(Float, nullable=True)

    # SQLite JSON storage for allowed models
    allowed_model_ids: Mapped[Optional[list[str]]] = mapped_column(JSON, nullable=True)

    # State tracking
    spent_usd: Mapped[float] = mapped_column(Float, default=0.0)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
