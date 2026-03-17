from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List, Optional
import uuid
import secrets
import hashlib

from database import get_db
from models.user import User
from models.virtual_key import VirtualKey
from schemas.virtual_key import VirtualKeyCreateRequest, VirtualKeyUpdateRequest, VirtualKeyResponse, VirtualKeyCreateResponse
from services.auth import get_current_user

router = APIRouter()


def generate_secure_key() -> tuple[str, str, str]:
    """Generates a raw key, its prefix, and its hash."""
    random_bytes = secrets.token_hex(24)  # 48 chars
    prefix = f"sk-kf-{random_bytes[:6]}"
    raw_key = f"{prefix}-{random_bytes[6:]}"
    key_hash = hashlib.sha256(raw_key.encode()).hexdigest()
    return raw_key, prefix, key_hash


@router.get("", response_model=List[VirtualKeyResponse])
async def list_virtual_keys(
    team_id: Optional[uuid.UUID] = None,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = select(VirtualKey).filter(VirtualKey.organization_id == current_user.organization_id)
    
    if team_id:
        query = query.filter(VirtualKey.team_id == team_id)
    
    result = await db.execute(query.order_by(VirtualKey.created_at.desc()))
    return result.scalars().all()


@router.post("", response_model=VirtualKeyCreateResponse, status_code=status.HTTP_201_CREATED)
async def create_virtual_key(
    request: VirtualKeyCreateRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    raw_key, prefix, key_hash = generate_secure_key()

    vk = VirtualKey(
        organization_id=current_user.organization_id,
        team_id=request.team_id,
        owner_id=current_user.id,
        alias=request.alias,
        key_prefix=prefix,
        key_hash=key_hash,
        owner_type=request.owner_type,
        rate_limit_rpm=request.rate_limit_rpm,
        rate_limit_tpm=request.rate_limit_tpm,
        max_budget_usd=request.max_budget_usd,
        allowed_model_ids=request.allowed_model_ids,
        is_active=True,
        spent_usd=0.0,
    )
    db.add(vk)
    await db.commit()
    await db.refresh(vk)

    return VirtualKeyCreateResponse(
        raw_key=raw_key,
        key_prefix=prefix,
        key_details=vk,
    )


@router.delete("/{key_id}", status_code=status.HTTP_204_NO_CONTENT)
async def revoke_virtual_key(
    key_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(VirtualKey).filter(
            VirtualKey.id == key_id,
            VirtualKey.organization_id == current_user.organization_id,
        )
    )
    vk = result.scalars().first()

    if not vk:
        raise HTTPException(status_code=404, detail="Key not found")

    await db.delete(vk)
    await db.commit()
    return None


@router.patch("/{key_id}", response_model=VirtualKeyResponse)
async def update_virtual_key(
    key_id: uuid.UUID,
    request: VirtualKeyUpdateRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(VirtualKey).filter(
            VirtualKey.id == key_id,
            VirtualKey.organization_id == current_user.organization_id,
        )
    )
    vk = result.scalars().first()

    if not vk:
        raise HTTPException(status_code=404, detail="Key not found")

    update_data = request.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(vk, key, value)

    await db.commit()
    await db.refresh(vk)
    return vk
