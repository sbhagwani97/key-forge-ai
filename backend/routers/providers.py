from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List
import uuid
import httpx

# In a real app we'd use cryptography.fernet to encrypt/decrypt with settings.ENCRYPTION_KEY
# Here we just mock encryption for the prototype
def mock_encrypt(raw_key: str) -> str:
    return f"enc_{raw_key[::-1]}"

# Validation config per provider: (url_or_url_fn, method, headers_fn)
# url_or_url_fn can be a static string or a callable(key) -> str for providers that embed the key in the URL
PROVIDER_VALIDATION = {
    "openai":    ("https://api.openai.com/v1/models",      "GET", lambda k: {"Authorization": f"Bearer {k}"}),
    "anthropic": ("https://api.anthropic.com/v1/models",   "GET", lambda k: {"x-api-key": k, "anthropic-version": "2023-06-01"}),
    "together":  ("https://api.together.xyz/v1/models",    "GET", lambda k: {"Authorization": f"Bearer {k}"}),
    "gemini":    ("https://generativelanguage.googleapis.com/v1beta/models", "GET", lambda k: {"x-goog-api-key": k}),
    "groq":      ("https://api.groq.com/openai/v1/models", "GET", lambda k: {"Authorization": f"Bearer {k}"}),
    "mistral":   ("https://api.mistral.ai/v1/models",      "GET", lambda k: {"Authorization": f"Bearer {k}"}),
    "cohere":    ("https://api.cohere.com/v2/models",      "GET", lambda k: {"Authorization": f"Bearer {k}"}),
}

from database import get_db
from models.user import User
from models.provider_key import ProviderKey
from schemas.provider import ProviderCreateRequest, ProviderResponse, ProviderTestRequest, ProviderTestResponse
from services.auth import get_current_user

router = APIRouter()

@router.post("/test", response_model=ProviderTestResponse)
async def test_provider_key(request: ProviderTestRequest):
    config = PROVIDER_VALIDATION.get(request.provider)
    if not config:
        raise HTTPException(status_code=400, detail=f"No validation config for provider '{request.provider}'")

    url_or_fn, method, headers_fn = config
    url = url_or_fn(request.raw_key) if callable(url_or_fn) else url_or_fn
    headers = {"Accept": "application/json", **headers_fn(request.raw_key)}

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.request(method, url, headers=headers)
        if resp.status_code in (200, 201):
            return ProviderTestResponse(success=True, message="API key is valid.")
        elif resp.status_code == 401:
            return ProviderTestResponse(success=False, message="Invalid API key — authentication failed.")
        else:
            return ProviderTestResponse(success=False, message=f"Provider returned status {resp.status_code}.")
    except httpx.TimeoutException:
        return ProviderTestResponse(success=False, message="Request timed out. Check your network or the provider status.")
    except Exception as e:
        return ProviderTestResponse(success=False, message=f"Connection error: {str(e)}")


@router.get("", response_model=List[ProviderResponse])
async def list_providers(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(ProviderKey)
        .filter(ProviderKey.organization_id == current_user.organization_id)
        .order_by(ProviderKey.created_at.desc())
    )
    return result.scalars().all()

@router.post("", response_model=ProviderResponse, status_code=status.HTTP_201_CREATED)
async def add_provider(
    request: ProviderCreateRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    encrypted = mock_encrypt(request.raw_key)

    prov = ProviderKey(
        organization_id=current_user.organization_id,
        provider=request.provider,
        alias=request.alias,
        encrypted_key=encrypted,
        is_active=True,
    )
    db.add(prov)
    await db.commit()
    await db.refresh(prov)
    return prov

@router.delete("/{provider_id}", status_code=status.HTTP_204_NO_CONTENT)
async def remove_provider(
    provider_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(ProviderKey).filter(
            ProviderKey.id == provider_id,
            ProviderKey.organization_id == current_user.organization_id,
        )
    )
    prov = result.scalars().first()

    if not prov:
        raise HTTPException(status_code=404, detail="Provider not found")

    await db.delete(prov)
    await db.commit()
    return None
