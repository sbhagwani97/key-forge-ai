from fastapi import HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
import hashlib
import httpx

from models.virtual_key import VirtualKey
from models.provider_key import ProviderKey
from models.llm_model import LLMModel

# Provider Configurations: Maps generic requests to specific provider endpoints
PROVIDER_CONFIG = {
    "openai": {
        "base_url": "https://api.openai.com/v1",
        "auth_type": "bearer",
        "endpoints": {
            "chat": "/chat/completions",
            "completions": "/completions",
            "embeddings": "/embeddings"
        }
    },
    "anthropic": {
        "base_url": "https://api.anthropic.com/v1",
        "auth_type": "header",
        "auth_header": "x-api-key",
        "extra_headers": {"anthropic-version": "2023-06-01"},
        "endpoints": {
            "chat": "/messages",
            "completions": "/messages"
        }
    },
    "together": {
        "base_url": "https://api.together.xyz/v1",
        "auth_type": "bearer",
        "endpoints": {
            "chat": "/chat/completions",
            "completions": "/completions"
        }
    },
    "gemini": {
        "base_url": "https://generativelanguage.googleapis.com/v1beta/openai",
        "auth_type": "bearer",
        "endpoints": {
            "chat": "/chat/completions",
            "embeddings": "/embeddings"
        }
    },
    "groq": {
        "base_url": "https://api.groq.com/openai/v1",
        "auth_type": "bearer",
        "endpoints": {
            "chat": "/chat/completions"
        }
    },
    "mistral": {
        "base_url": "https://api.mistral.ai/v1",
        "auth_type": "bearer",
        "endpoints": {
            "chat": "/chat/completions",
            "embeddings": "/embeddings"
        }
    },
    "cohere": {
        "base_url": "https://api.cohere.com/v2",
        "auth_type": "bearer",
        "endpoints": {
            "chat": "/chat",
            "embeddings": "/embed"
        }
    }
}

# We'd mock decrypt here using ENCRYPTION_KEY
def mock_decrypt(encrypted: str) -> str:
    if encrypted.startswith("enc_"):
        return encrypted[4:][::-1]
    return encrypted

async def validate_virtual_key(token: str, db: AsyncSession) -> VirtualKey:
    """Validates the Barear sk-kf-* token against the DB."""
    if not token.startswith("sk-kf-"):
        raise HTTPException(status_code=401, detail="Invalid token format")
        
    parts = token.split("-")
    if len(parts) != 4:
        raise HTTPException(status_code=401, detail="Invalid token format")
        
    prefix = f"sk-kf-{parts[2]}"
    key_hash = hashlib.sha256(token.encode()).hexdigest()
    
    result = await db.execute(select(VirtualKey).filter(VirtualKey.key_prefix == prefix, VirtualKey.key_hash == key_hash))
    vk = result.scalars().first()
    
    if not vk or not vk.is_active:
        raise HTTPException(status_code=401, detail="Invalid or inactive virtual key")
        
    return vk

async def execute_proxy_request(
    request_body: dict, 
    path: str, 
    virtual_key: VirtualKey, 
    db: AsyncSession
) -> httpx.Response:
    """Finds the provider, maps the request, and executes it, returning the httpx response."""
    
    model_id = request_body.get("model")
    if not model_id:
        raise HTTPException(status_code=400, detail="Model must be specified in request body")
        
    if virtual_key.allowed_model_ids and model_id not in virtual_key.allowed_model_ids:
        raise HTTPException(status_code=403, detail="Virtual key not authorized for this model")

    # Look up provider from model registry
    model_result = await db.execute(select(LLMModel).filter(LLMModel.id == model_id, LLMModel.is_enabled == True))
    model_record = model_result.scalars().first()

    if not model_record:
        raise HTTPException(status_code=400, detail=f"Model '{model_id}' not found or not enabled in the model registry")

    provider_name = model_record.provider

    result = await db.execute(
        select(ProviderKey).filter(
            ProviderKey.provider == provider_name,
            ProviderKey.is_active == True,
            ProviderKey.organization_id == virtual_key.organization_id,
        )
    )
    provider_key = result.scalars().first()
    
    if not provider_key:
         raise HTTPException(status_code=502, detail=f"No active provider key configured for {provider_name}")
         
    actual_api_key = mock_decrypt(provider_key.encrypted_key)
    
    config = PROVIDER_CONFIG.get(provider_name)
    if not config:
        raise HTTPException(status_code=400, detail=f"No routing configuration for provider '{provider_name}'")
        
    # 1. Determine Intent from path (e.g., chat, completions, embeddings)
    clean_path = path.lower().lstrip("/")
    # Strip common prefixes like 'v1/' or 'openai/v1/'
    if clean_path.startswith("v1/"): clean_path = clean_path[3:]
    if clean_path.startswith("openai/v1/"): clean_path = clean_path[10:]
    
    intent = "chat" # default
    if "chat" in clean_path: intent = "chat"
    elif "completions" in clean_path: intent = "completions"
    elif "embed" in clean_path: intent = "embeddings"
    
    # 2. Map to provider-specific endpoint
    provider_path = config["endpoints"].get(intent)
    if not provider_path:
        # Fallback to original path if no mapping exists
        provider_path = f"/{clean_path}"
        
    target_url = f"{config['base_url'].rstrip('/')}{provider_path}"
    
    # 3. Setup Headers
    headers = {"Content-Type": "application/json"}
    if config["auth_type"] == "bearer":
        headers["Authorization"] = f"Bearer {actual_api_key}"
    elif config["auth_type"] == "header":
        headers[config["auth_header"]] = actual_api_key
        
    if "extra_headers" in config:
        headers.update(config["extra_headers"])
    
    async with httpx.AsyncClient() as client:
        # Check if we should fake the response for local UI testing
        if "mock" in model_id.lower():
             return httpx.Response(200, json={
                "id": "chatcmpl-mock",
                "object": "chat.completion",
                "created": 123456789,
                "model": model_id,
                "choices": [{"index": 0, "message": {"role": "assistant", "content": "I am a helpful AI assistant routed through KeyForge!"}, "finish_reason": "stop"}],
                "usage": {"prompt_tokens": 10, "completion_tokens": 20, "total_tokens": 30}
            })
             
        # Real proxy call
        response = await client.post(target_url, json=request_body, headers=headers, timeout=60.0)
        return response
