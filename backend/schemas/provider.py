from pydantic import BaseModel
from typing import Optional
from datetime import datetime
import uuid

class ProviderTestRequest(BaseModel):
    provider: str
    raw_key: str

class ProviderTestResponse(BaseModel):
    success: bool
    message: str

class ProviderCreateRequest(BaseModel):
    provider: str
    alias: str
    raw_key: str # The unencrypted key submitted by user

class ProviderResponse(BaseModel):
    id: uuid.UUID
    provider: str
    alias: str
    is_active: bool
    created_at: datetime
    
    class Config:
        from_attributes = True
