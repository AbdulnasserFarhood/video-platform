from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
from app.services.brand import (
    list_brands, get_brand, create_brand, update_brand, delete_brand, ensure_default, DEFAULT_BRAND
)
from app.models.schemas import BrandCreate, BrandUpdate, BrandOut

router = APIRouter()


@router.get("/brands", response_model=List[Dict[str, Any]])
async def brands_list():
    return list_brands()


@router.get("/brands/default", response_model=Dict[str, Any])
async def brands_default():
    return ensure_default()


@router.post("/brands", response_model=Dict[str, Any])
async def brands_create(data: BrandCreate):
    return create_brand(data.dict())


@router.get("/brands/{brand_id}", response_model=Dict[str, Any])
async def brands_get(brand_id: int):
    b = get_brand(brand_id)
    if not b:
        raise HTTPException(status_code=404, detail="Brand not found")
    return b


@router.put("/brands/{brand_id}", response_model=Dict[str, Any])
async def brands_update(brand_id: int, data: BrandUpdate):
    b = update_brand(brand_id, data.dict(exclude_unset=True))
    if not b:
        raise HTTPException(status_code=404, detail="Brand not found")
    return b


@router.delete("/brands/{brand_id}")
async def brands_delete(brand_id: int):
    ok = delete_brand(brand_id)
    if not ok:
        raise HTTPException(status_code=404, detail="Brand not found")
    return {"status": "deleted"}
