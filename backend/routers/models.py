from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List

from database import get_db
from models.llm_model import LLMModel
from schemas.model import ModelCreateRequest, ModelUpdateRequest, ModelResponse

router = APIRouter()

@router.get("", response_model=List[ModelResponse])
async def list_models(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(LLMModel).order_by(LLMModel.provider, LLMModel.id))
    return result.scalars().all()

@router.post("", response_model=ModelResponse, status_code=status.HTTP_201_CREATED)
async def add_model(request: ModelCreateRequest, db: AsyncSession = Depends(get_db)):
    existing_result = await db.execute(select(LLMModel).filter(LLMModel.id == request.id))
    if existing_result.scalars().first():
         raise HTTPException(status_code=400, detail="Model already exists")

    model = LLMModel(
        id=request.id,
        display_name=request.display_name,
        provider=request.provider,
        cost_per_1k_prompt_tokens=request.cost_per_1k_prompt_tokens,
        cost_per_1k_completion_tokens=request.cost_per_1k_completion_tokens,
        is_enabled=True
    )
    db.add(model)
    await db.commit()
    await db.refresh(model)
    return model

@router.patch("/{model_id:path}", response_model=ModelResponse)
async def update_model(model_id: str, request: ModelUpdateRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(LLMModel).filter(LLMModel.id == model_id))
    model = result.scalars().first()
    
    if not model:
        raise HTTPException(status_code=404, detail="Model not found")
        
    update_data = request.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(model, key, value)
        
    await db.commit()
    await db.refresh(model)
    return model
