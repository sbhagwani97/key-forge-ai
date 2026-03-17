from sqlalchemy import String, Boolean, Float
from sqlalchemy.orm import Mapped, mapped_column
from typing import Optional
from models.base import Base, TimestampMixin

class LLMModel(Base, TimestampMixin):
    __tablename__ = "llm_models"

    id: Mapped[str] = mapped_column(String(255), primary_key=True) # e.g. "gpt-4o"
    display_name: Mapped[str] = mapped_column(String(255))
    provider: Mapped[str] = mapped_column(String(50), index=True)
    
    cost_per_1k_prompt_tokens: Mapped[float] = mapped_column(Float, default=0.0)
    cost_per_1k_completion_tokens: Mapped[float] = mapped_column(Float, default=0.0)
    
    is_enabled: Mapped[bool] = mapped_column(Boolean, default=True)
