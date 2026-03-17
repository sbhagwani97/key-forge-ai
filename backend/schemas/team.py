from pydantic import BaseModel, ConfigDict
from typing import Optional
import uuid
from datetime import datetime

class TeamBase(BaseModel):
    name: str
    is_active: bool = True

class TeamCreate(TeamBase):
    pass

class TeamUpdate(BaseModel):
    name: Optional[str] = None
    is_active: Optional[bool] = None

class TeamResponse(TeamBase):
    id: uuid.UUID
    organization_id: uuid.UUID
    slug: str
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
