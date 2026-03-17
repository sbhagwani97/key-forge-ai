from sqlalchemy import String, Boolean, Text, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column
from typing import Optional
import uuid
from models.base import Base, UUIDMixin, TimestampMixin

class ProviderKey(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "provider_keys"

    organization_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        ForeignKey("organizations.id"), nullable=True, index=True
    )

    provider: Mapped[str] = mapped_column(String(50), index=True)  # e.g. "openai", "anthropic"
    alias: Mapped[str] = mapped_column(String(255))

    # Secure storage: Encrypted actual API key for the provider
    encrypted_key: Mapped[str] = mapped_column(Text)

    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
