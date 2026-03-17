from pydantic import BaseModel
from typing import Optional, Any
from datetime import datetime
import uuid

class RequestLogResponse(BaseModel):
    id: str
    timestamp: datetime
    virtual_key_id: uuid.UUID
    provider: str
    model: str
    prompt_tokens: int
    completion_tokens: int
    total_tokens: int
    cost_usd: float
    latency_ms: int
    status_code: int
    is_error: bool
    error_message: Optional[str] = None
    
    class Config:
        from_attributes = True

class DashboardMetricsResponse(BaseModel):
    total_requests: int
    total_tokens: int
    total_spend_usd: float
    avg_latency_ms: float
    error_rate: float
    recent_activity: list[RequestLogResponse]
