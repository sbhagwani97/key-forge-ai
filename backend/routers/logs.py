from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List

from database import get_db
from models.user import User
from models.request_log import RequestLog
from schemas.request_log import RequestLogResponse
from services.auth import get_current_user

router = APIRouter()

@router.get("", response_model=List[RequestLogResponse])
async def list_logs(
    limit: int = Query(50, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(RequestLog)
        .filter(RequestLog.organization_id == current_user.organization_id)
        .order_by(RequestLog.timestamp.desc())
        .offset(offset)
        .limit(limit)
    )
    return result.scalars().all()
