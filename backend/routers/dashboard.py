from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from typing import List

from database import get_db
from models.user import User
from models.request_log import RequestLog
from schemas.request_log import DashboardMetricsResponse, RequestLogResponse
from services.auth import get_current_user

router = APIRouter()

@router.get("", response_model=DashboardMetricsResponse)
async def get_dashboard_metrics(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    org_id = current_user.organization_id

    total_reqs = await db.scalar(
        select(func.count()).select_from(RequestLog).filter(RequestLog.organization_id == org_id)
    ) or 0
    total_tokens = await db.scalar(
        select(func.sum(RequestLog.total_tokens)).filter(RequestLog.organization_id == org_id)
    ) or 0
    total_spend = await db.scalar(
        select(func.sum(RequestLog.cost_usd)).filter(RequestLog.organization_id == org_id)
    ) or 0.0
    avg_latency = await db.scalar(
        select(func.avg(RequestLog.latency_ms)).filter(RequestLog.organization_id == org_id)
    ) or 0.0

    error_count = await db.scalar(
        select(func.count()).select_from(RequestLog).filter(
            RequestLog.organization_id == org_id, RequestLog.is_error == True
        )
    ) or 0
    error_rate = (error_count / total_reqs * 100) if total_reqs > 0 else 0.0

    recent_result = await db.execute(
        select(RequestLog)
        .filter(RequestLog.organization_id == org_id)
        .order_by(RequestLog.timestamp.desc())
        .limit(5)
    )
    recent_activity = recent_result.scalars().all()

    return DashboardMetricsResponse(
        total_requests=total_reqs,
        total_tokens=int(total_tokens),
        total_spend_usd=float(total_spend),
        avg_latency_ms=float(avg_latency),
        error_rate=float(error_rate),
        recent_activity=recent_activity,
    )
