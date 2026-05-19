from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel
from typing import Optional
from datetime import datetime, timezone
from database import db
from auth_utils import get_current_user, require_role
import uuid

router = APIRouter(prefix="/api/materials", tags=["materials"])


class MaterialCreate(BaseModel):
    name: str
    category: str = ""
    supplier: str = ""
    unit: str = "meters"
    stock_qty: float = 0
    rate: float = 0


class MaterialUpdate(BaseModel):
    name: Optional[str] = None
    category: Optional[str] = None
    supplier: Optional[str] = None
    unit: Optional[str] = None
    stock_qty: Optional[float] = None
    rate: Optional[float] = None


@router.get("")
async def list_materials(request: Request, search: str = "", category: str = "", skip: int = 0, limit: int = 100):
    await get_current_user(request)
    query = {}
    if search:
        query["$or"] = [
            {"name": {"$regex": search, "$options": "i"}},
            {"supplier": {"$regex": search, "$options": "i"}},
        ]
    if category:
        query["category"] = category

    materials = await db.raw_materials.find(query, {"_id": 0}).sort("name", 1).skip(skip).limit(limit).to_list(limit)
    total = await db.raw_materials.count_documents(query)
    return {"materials": materials, "total": total}


@router.post("")
async def create_material(req: MaterialCreate, request: Request):
    await require_role("admin", "inventory")(request)
    material = {
        "id": str(uuid.uuid4()),
        "name": req.name,
        "category": req.category,
        "supplier": req.supplier,
        "unit": req.unit,
        "stock_qty": req.stock_qty,
        "rate": req.rate,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.raw_materials.insert_one(material)
    material.pop("_id", None)
    return material


@router.put("/{material_id}")
async def update_material(material_id: str, req: MaterialUpdate, request: Request):
    await require_role("admin", "inventory")(request)
    update_data = {k: v for k, v in req.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No fields to update")
    update_data["updated_at"] = datetime.now(timezone.utc).isoformat()
    result = await db.raw_materials.update_one({"id": material_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Material not found")
    material = await db.raw_materials.find_one({"id": material_id}, {"_id": 0})
    return material


@router.delete("/{material_id}")
async def delete_material(material_id: str, request: Request):
    await require_role("admin")(request)
    result = await db.raw_materials.delete_one({"id": material_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Material not found")
    return {"message": "Material deleted"}


@router.get("/low-stock")
async def low_stock_materials(request: Request, threshold: float = 10):
    await get_current_user(request)
    materials = await db.raw_materials.find(
        {"stock_qty": {"$lte": threshold}}, {"_id": 0}
    ).sort("stock_qty", 1).to_list(100)
    return {"materials": materials}
