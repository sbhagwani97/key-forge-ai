from fastapi import APIRouter, Depends, HTTPException, Request, Response
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
import time
import json
import traceback

from database import get_db
from models.request_log import RequestLog
from models.llm_model import LLMModel
from services.gateway import validate_virtual_key, execute_proxy_request

router = APIRouter()
security = HTTPBearer(auto_error=False)

@router.post("/{path:path}")
async def proxy_inference(
    path: str,
    request: Request,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: AsyncSession = Depends(get_db)
):
    if not credentials:
        raise HTTPException(status_code=401, detail="Missing authorization")

    start_time = time.time()

    # 1. Authenticate Virtual Key
    try:
        vk = await validate_virtual_key(credentials.credentials, db)
    except Exception as e:
        raise e

    # Read body
    body_bytes = await request.body()
    try:
        request_body = json.loads(body_bytes)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid JSON body")

    model_id = request_body.get("model", "unknown")

    # Look up model from DB for provider and pricing
    model_record_result = await db.execute(
        select(LLMModel).filter(LLMModel.id == model_id)
    )
    model_record = model_record_result.scalars().first()
    provider_name = model_record.provider if model_record else "unknown"

    status_code = 500
    is_error = True
    error_message = None
    response_body = {}

    # 2. Execute Upstream Request
    exc_to_raise = None
    try:
        upstream_response = await execute_proxy_request(request_body, path, vk, db)
        status_code = upstream_response.status_code
        is_error = status_code >= 400

        if is_error:
            error_message = upstream_response.text
        else:
            response_body = upstream_response.json()

    except HTTPException as e:
        status_code = e.status_code
        is_error = True
        error_message = f"HTTP {e.status_code}: {e.detail}"
        exc_to_raise = e
    except Exception as e:
        status_code = 500
        is_error = True
        # Capture full traceback for internal errors
        error_message = traceback.format_exc()
        exc_to_raise = HTTPException(status_code=500, detail=f"Internal Proxy Error")

    # 3. Log the request (always, regardless of success/failure)
    try:
        latency_ms = int((time.time() - start_time) * 1000)

        # Standard extraction logic that handles most providers
        prompt_tokens = 0
        completion_tokens = 0
        
        # 3.1 Try 'usage' (OpenAI, Together, Anthropic, Mistral)
        usage = response_body.get("usage")
        if not usage:
             # 3.2 Try 'meta.tokens' or 'meta.billed_units' (Cohere V2)
             meta = response_body.get("meta", {})
             usage = meta.get("tokens") or meta.get("billed_units") or meta.get("usage")
             
        if not usage:
            # 3.3 Try Top-level usage if it's not a dict but flattened (uncommon but possible in some proxies)
            usage = response_body

        if isinstance(usage, dict):
            # Input / Prompt
            prompt_tokens = (
                usage.get("prompt_tokens") or 
                usage.get("input_tokens") or 
                usage.get("input") or 
                usage.get("prompt_token_count") or # Native Gemini
                0
            )
            # Output / Completion
            completion_tokens = (
                usage.get("completion_tokens") or 
                usage.get("output_tokens") or 
                usage.get("output") or 
                usage.get("candidates_token_count") or # Native Gemini
                0
            )

        total_tokens = prompt_tokens + completion_tokens

        if model_record:
            cost = (
                (prompt_tokens / 1000.0) * model_record.cost_per_1k_prompt_tokens +
                (completion_tokens / 1000.0) * model_record.cost_per_1k_completion_tokens
            )
        else:
            cost = 0.0

        log = RequestLog(
            virtual_key_id=vk.id,
            organization_id=vk.organization_id,
            provider=provider_name,
            model=model_id,
            prompt_tokens=prompt_tokens,
            completion_tokens=completion_tokens,
            total_tokens=total_tokens,
            cost_usd=cost,
            latency_ms=latency_ms,
            status_code=status_code,
            is_error=is_error,
            error_message=error_message
        )
        vk.spent_usd += cost
        db.add(log)
        await db.commit()

        # Normalize the usage field in the actual response body returned to the user
        if "usage" in response_body:
            response_body["usage"] = {
                "prompt_tokens": prompt_tokens,
                "completion_tokens": completion_tokens,
                "total_tokens": total_tokens
            }
    except Exception as log_err:
        print(f"[proxy] WARNING: Failed to write request log: {log_err}")

    if exc_to_raise:
        raise exc_to_raise

    return response_body
