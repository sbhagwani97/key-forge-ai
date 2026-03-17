from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime
import uuid

# --- Requests ---

class SignupRequest(BaseModel):
    email: EmailStr
    password: str
    company_name: str
    full_name: Optional[str] = None

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

# --- Responses ---

class OrgResponse(BaseModel):
    id: uuid.UUID
    name: str
    slug: str

    class Config:
        from_attributes = True

class UserResponse(BaseModel):
    id: uuid.UUID
    email: EmailStr
    full_name: Optional[str] = None
    role: str
    is_active: bool
    organization_id: Optional[uuid.UUID] = None
    created_at: datetime

    class Config:
        from_attributes = True

class TokenResponse(BaseModel):
    user: UserResponse
    organization_name: Optional[str] = None
    access_token: str
    token_type: str = "bearer"
    expires_in: int
