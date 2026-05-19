from fastapi import APIRouter, HTTPException, Request, Query
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime, timezone
from database import db
from auth_utils import get_current_user, require_role
import uuid

router = APIRouter(prefix="/api/designs", tags=["designs"])


class DesignCreate(BaseModel):
    design_no: str
    category: str
    hsn_code: str = ""
    supplier: str = ""
    image_url: str = ""


class DesignUpdate(BaseModel):
    design_no: Optional[str] = None
    category: Optional[str] = None
    hsn_code: Optional[str] = None
    supplier: Optional[str] = None
    image_url: Optional[str] = None


class ComponentCreate(BaseModel):
    raw_material_id: str
    color: str = ""
    qty_per_piece: float = 0


class AverageCreate(BaseModel):
    raw_material_id: str
    avg_qty_per_piece: float


@router.get("")
async def list_designs(request: Request, search: str = "", category: str = "", skip: int = 0, limit: int = 50):
    await get_current_user(request)
    query = {}
    if search:
        query["$or"] = [
            {"design_no": {"$regex": search, "$options": "i"}},
            {"category": {"$regex": search, "$options": "i"}},
        ]
    if category:
        query["category"] = category

    designs = await db.designs.find(query, {"_id": 0}).sort("created_at", -1).skip(skip).limit(limit).to_list(limit)
    total = await db.designs.count_documents(query)
    return {"designs": designs, "total": total}


@router.post("")
async def create_design(req: DesignCreate, request: Request):
    user = await require_role("admin", "merchandiser")(request)
    existing = await db.designs.find_one({"design_no": req.design_no})
    if existing:
        raise HTTPException(status_code=400, detail="Design number already exists")

    design = {
        "id": str(uuid.uuid4()),
        "design_no": req.design_no,
        "category": req.category,
        "hsn_code": req.hsn_code,
        "supplier": req.supplier,
        "image_url": req.image_url,
        "created_by": user["_id"],
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.designs.insert_one(design)
    design.pop("_id", None)
    return design


@router.get("/{design_id}")
async def get_design(design_id: str, request: Request):
    await get_current_user(request)
    design = await db.designs.find_one({"id": design_id}, {"_id": 0})
    if not design:
        raise HTTPException(status_code=404, detail="Design not found")

    components = await db.design_components.find({"design_id": design_id}, {"_id": 0}).to_list(100)
    averages = await db.averages.find({"design_id": design_id}, {"_id": 0}).to_list(100)
    
    # Enrich components with material names
    for comp in components:
        material = await db.raw_materials.find_one({"id": comp.get("raw_material_id")}, {"_id": 0, "name": 1, "unit": 1})
        if material:
            comp["material_name"] = material.get("name", "")
            comp["material_unit"] = material.get("unit", "")

    for avg in averages:
        material = await db.raw_materials.find_one({"id": avg.get("raw_material_id")}, {"_id": 0, "name": 1, "unit": 1})
        if material:
            avg["material_name"] = material.get("name", "")
            avg["material_unit"] = material.get("unit", "")

    design["components"] = components
    design["averages"] = averages
    return design


@router.put("/{design_id}")
async def update_design(design_id: str, req: DesignUpdate, request: Request):
    await require_role("admin", "merchandiser")(request)
    update_data = {k: v for k, v in req.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No fields to update")
    update_data["updated_at"] = datetime.now(timezone.utc).isoformat()
    result = await db.designs.update_one({"id": design_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Design not found")
    design = await db.designs.find_one({"id": design_id}, {"_id": 0})
    return design


@router.delete("/{design_id}")
async def delete_design(design_id: str, request: Request):
    await require_role("admin")(request)
    result = await db.designs.delete_one({"id": design_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Design not found")
    await db.design_components.delete_many({"design_id": design_id})
    await db.averages.delete_many({"design_id": design_id})
    return {"message": "Design deleted"}


@router.post("/{design_id}/components")
async def add_component(design_id: str, req: ComponentCreate, request: Request):
    await require_role("admin", "merchandiser")(request)
    design = await db.designs.find_one({"id": design_id})
    if not design:
        raise HTTPException(status_code=404, detail="Design not found")

    component = {
        "id": str(uuid.uuid4()),
        "design_id": design_id,
        "raw_material_id": req.raw_material_id,
        "color": req.color,
        "qty_per_piece": req.qty_per_piece,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.design_components.insert_one(component)
    component.pop("_id", None)
    return component


@router.delete("/{design_id}/components/{component_id}")
async def remove_component(design_id: str, component_id: str, request: Request):
    await require_role("admin", "merchandiser")(request)
    result = await db.design_components.delete_one({"id": component_id, "design_id": design_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Component not found")
    return {"message": "Component removed"}


@router.post("/{design_id}/averages")
async def add_average(design_id: str, req: AverageCreate, request: Request):
    await require_role("admin", "merchandiser")(request)
    design = await db.designs.find_one({"id": design_id})
    if not design:
        raise HTTPException(status_code=404, detail="Design not found")

    existing = await db.averages.find_one({"design_id": design_id, "raw_material_id": req.raw_material_id})
    if existing:
        await db.averages.update_one(
            {"design_id": design_id, "raw_material_id": req.raw_material_id},
            {"$set": {"avg_qty_per_piece": req.avg_qty_per_piece, "updated_at": datetime.now(timezone.utc).isoformat()}}
        )
        updated = await db.averages.find_one({"design_id": design_id, "raw_material_id": req.raw_material_id}, {"_id": 0})
        return updated

    avg_doc = {
        "id": str(uuid.uuid4()),
        "design_id": design_id,
        "raw_material_id": req.raw_material_id,
        "avg_qty_per_piece": req.avg_qty_per_piece,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.averages.insert_one(avg_doc)
    avg_doc.pop("_id", None)
    return avg_doc


@router.delete("/{design_id}/averages/{average_id}")
async def remove_average(design_id: str, average_id: str, request: Request):
    await require_role("admin", "merchandiser")(request)
    result = await db.averages.delete_one({"id": average_id, "design_id": design_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Average not found")
    return {"message": "Average removed"}
