from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
import uuid

# --- Requests ---

class VirtualKeyCreateRequest(BaseModel):
    alias: str
    team_id: Optional[uuid.UUID] = None
    owner_type: str = "user"
    rate_limit_rpm: Optional[int] = None
    rate_limit_tpm: Optional[int] = None
    max_budget_usd: Optional[float] = None
    allowed_model_ids: Optional[List[str]] = Field(default_factory=list)

class VirtualKeyUpdateRequest(BaseModel):
    alias: Optional[str] = None
    is_active: Optional[bool] = None
    rate_limit_rpm: Optional[int] = None
    rate_limit_tpm: Optional[int] = None
    max_budget_usd: Optional[float] = None
    allowed_model_ids: Optional[List[str]] = None

# --- Responses ---

class VirtualKeyResponse(BaseModel):
    id: uuid.UUID
    alias: str
    key_prefix: str
    owner_type: str
    owner_id: Optional[uuid.UUID] = None
    organization_id: Optional[uuid.UUID] = None
    team_id: Optional[uuid.UUID] = None
    rate_limit_rpm: Optional[int]
    rate_limit_tpm: Optional[int]
    max_budget_usd: Optional[float]
    spent_usd: float
    is_active: bool
    created_at: datetime
    allowed_model_ids: Optional[List[str]]

    class Config:
        from_attributes = True

class VirtualKeyCreateResponse(BaseModel):
    raw_key: str
    key_prefix: str
    key_details: VirtualKeyResponse
