from typing import List, Dict, Any, Optional
from app.core.config import DEFAULT_BRAND

_brands: List[Dict[str, Any]] = []
_next_id = 1


def list_brands() -> List[Dict[str, Any]]:
    return _brands


def get_brand(brand_id: int) -> Optional[Dict[str, Any]]:
    for b in _brands:
        if b["id"] == brand_id:
            return b
    return None


def create_brand(data: Dict[str, Any]) -> Dict[str, Any]:
    global _next_id
    brand = {"id": _next_id, **data}
    _next_id += 1
    _brands.append(brand)
    return brand


def update_brand(brand_id: int, data: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    for b in _brands:
        if b["id"] == brand_id:
            b.update(data)
            return b
    return None


def delete_brand(brand_id: int) -> bool:
    global _brands
    for i, b in enumerate(_brands):
        if b["id"] == brand_id:
            _brands.pop(i)
            return True
    return None


def ensure_default() -> Dict[str, Any]:
    existing = [b for b in _brands if b.get("name") == "default"]
    if existing:
        return existing[0]
    return create_brand(dict(DEFAULT_BRAND, id=0))
