import re
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List
import uuid

from database import get_db
from models.user import User
from models.team import Team
from schemas.team import TeamCreate, TeamUpdate, TeamResponse
from services.auth import get_current_user, require_admin

router = APIRouter()

def _slugify(name: str) -> str:
    slug = name.lower().strip()
    slug = re.sub(r"[^a-z0-9]+", "-", slug)
    return slug.strip("-")[:100]

@router.get("", response_model=List[TeamResponse])
async def list_teams(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(Team)
        .filter(Team.organization_id == current_user.organization_id)
        .order_by(Team.created_at.desc())
    )
    return result.scalars().all()

@router.post("", response_model=TeamResponse, status_code=status.HTTP_201_CREATED)
async def create_team(
    request: TeamCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    slug = _slugify(request.name)
    base_slug = slug
    suffix = 1
    while True:
        collision = await db.execute(select(Team).filter(Team.slug == slug))
        if not collision.scalars().first():
            break
        slug = f"{base_slug}-{suffix}"
        suffix += 1

    team = Team(
        name=request.name,
        slug=slug,
        organization_id=current_user.organization_id,
        is_active=request.is_active,
    )
    db.add(team)
    await db.commit()
    await db.refresh(team)
    return team

@router.get("/{team_id}", response_model=TeamResponse)
async def get_team(
    team_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(Team).filter(
            Team.id == team_id,
            Team.organization_id == current_user.organization_id
        )
    )
    team = result.scalars().first()
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")
    return team

@router.patch("/{team_id}", response_model=TeamResponse)
async def update_team(
    team_id: uuid.UUID,
    request: TeamUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    result = await db.execute(
        select(Team).filter(
            Team.id == team_id,
            Team.organization_id == current_user.organization_id
        )
    )
    team = result.scalars().first()
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")

    update_data = request.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(team, key, value)

    await db.commit()
    await db.refresh(team)
    return team

@router.delete("/{team_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_team(
    team_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    result = await db.execute(
        select(Team).filter(
            Team.id == team_id,
            Team.organization_id == current_user.organization_id
        )
    )
    team = result.scalars().first()
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")

    await db.delete(team)
    await db.commit()
    return None
