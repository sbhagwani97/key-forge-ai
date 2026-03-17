from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class ModelCreateRequest(BaseModel):
    id: str
    display_name: str
    provider: str
    cost_per_1k_prompt_tokens: float = 0.0
    cost_per_1k_completion_tokens: float = 0.0

class ModelUpdateRequest(BaseModel):
    display_name: Optional[str] = None
    cost_per_1k_prompt_tokens: Optional[float] = None
    cost_per_1k_completion_tokens: Optional[float] = None
    is_enabled: Optional[bool] = None

class ModelResponse(BaseModel):
    id: str
    display_name: str
    provider: str
    cost_per_1k_prompt_tokens: float
    cost_per_1k_completion_tokens: float
    is_enabled: bool
    
    class Config:
        from_attributes = True
