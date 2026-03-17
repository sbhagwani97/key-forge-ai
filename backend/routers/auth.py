import re
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from datetime import datetime, timezone

from database import get_db
from models.user import User
from models.organization import Organization
from schemas.auth import SignupRequest, LoginRequest, TokenResponse
from services.security import get_password_hash, verify_password, create_access_token

router = APIRouter()


def _slugify(name: str) -> str:
    slug = name.lower().strip()
    slug = re.sub(r"[^a-z0-9]+", "-", slug)
    return slug.strip("-")[:100]


@router.post("/signup", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
async def signup(request: SignupRequest, db: AsyncSession = Depends(get_db)):
    # Check email not already registered
    existing = await db.execute(select(User).filter(User.email == request.email))
    if existing.scalars().first():
        raise HTTPException(status_code=409, detail="Email already registered")

    # Create the organization
    slug = _slugify(request.company_name)
    # Make slug unique by appending a suffix if needed
    base_slug = slug
    suffix = 1
    while True:
        collision = await db.execute(select(Organization).filter(Organization.slug == slug))
        if not collision.scalars().first():
            break
        slug = f"{base_slug}-{suffix}"
        suffix += 1

    org = Organization(name=request.company_name, slug=slug)
    db.add(org)
    await db.flush()  # get org.id before creating user

    # Create the admin user linked to that org
    hashed_password = get_password_hash(request.password)
    user = User(
        email=request.email,
        hashed_password=hashed_password,
        full_name=request.full_name,
        role="superadmin",
        is_active=True,
        organization_id=org.id,
    )
    db.add(user)
    await db.commit()
    await db.refresh(user)

    access_token = create_access_token(
        data={"sub": str(user.id), "email": user.email, "role": user.role, "org_id": str(org.id)}
    )

    return {
        "user": user,
        "organization_name": org.name,
        "access_token": access_token,
        "token_type": "bearer",
        "expires_in": 3600,
    }


@router.post("/login", response_model=TokenResponse)
async def login(request: LoginRequest, db: AsyncSession = Depends(get_db)):
    user_result = await db.execute(select(User).filter(User.email == request.email))
    user = user_result.scalars().first()

    if not user or not verify_password(request.password, user.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")

    if not user.is_active:
        raise HTTPException(status_code=400, detail="Inactive user")

    # Look up org name
    org_name = None
    if user.organization_id:
        org_result = await db.execute(select(Organization).filter(Organization.id == user.organization_id))
        org = org_result.scalars().first()
        org_name = org.name if org else None

    user.last_login_at = datetime.now(timezone.utc)
    await db.commit()

    access_token = create_access_token(
        data={
            "sub": str(user.id),
            "email": user.email,
            "role": user.role,
            "org_id": str(user.organization_id) if user.organization_id else None,
        }
    )

    return {
        "user": user,
        "organization_name": org_name,
        "access_token": access_token,
        "token_type": "bearer",
        "expires_in": 3600,
    }
