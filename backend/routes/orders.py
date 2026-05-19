from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime, timezone
from database import db
from auth_utils import get_current_user, require_role
import uuid

router = APIRouter(prefix="/api/orders", tags=["orders"])


class OrderCreate(BaseModel):
    design_id: str
    total_qty: int
    colors: List[str] = []
    sizes: List[str] = []
    notes: str = ""


class OrderUpdate(BaseModel):
    total_qty: Optional[int] = None
    colors: Optional[List[str]] = None
    sizes: Optional[List[str]] = None
    status: Optional[str] = None
    notes: Optional[str] = None


@router.get("")
async def list_orders(request: Request, status: str = "", search: str = "", skip: int = 0, limit: int = 50):
    await get_current_user(request)
    query = {}
    if status:
        query["status"] = status
    if search:
        query["$or"] = [
            {"order_no": {"$regex": search, "$options": "i"}},
        ]

    orders = await db.orders.find(query, {"_id": 0}).sort("created_at", -1).skip(skip).limit(limit).to_list(limit)
    total = await db.orders.count_documents(query)

    # Enrich with design info
    for order in orders:
        design = await db.designs.find_one({"id": order.get("design_id")}, {"_id": 0, "design_no": 1, "category": 1})
        if design:
            order["design_no"] = design.get("design_no", "")
            order["design_category"] = design.get("category", "")

    return {"orders": orders, "total": total}


@router.post("")
async def create_order(req: OrderCreate, request: Request):
    user = await require_role("admin", "merchandiser")(request)

    design = await db.designs.find_one({"id": req.design_id})
    if not design:
        raise HTTPException(status_code=404, detail="Design not found")

    # Generate order number
    count = await db.orders.count_documents({})
    order_no = f"ORD-{count + 1:05d}"

    order = {
        "id": str(uuid.uuid4()),
        "order_no": order_no,
        "design_id": req.design_id,
        "design_no": design.get("design_no", ""),
        "total_qty": req.total_qty,
        "colors": req.colors,
        "sizes": req.sizes,
        "status": "pending",
        "notes": req.notes,
        "dispatched_qty": 0,
        "created_by": user["_id"],
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.orders.insert_one(order)
    order.pop("_id", None)
    return order


@router.get("/{order_id}")
async def get_order(order_id: str, request: Request):
    await get_current_user(request)
    order = await db.orders.find_one({"id": order_id}, {"_id": 0})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    design = await db.designs.find_one({"id": order.get("design_id")}, {"_id": 0})
    if design:
        order["design"] = design

    batches = await db.production_batches.find({"order_id": order_id}, {"_id": 0}).to_list(100)
    order["batches"] = batches

    dispatches = await db.dispatches.find({"order_id": order_id}, {"_id": 0}).to_list(100)
    order["dispatches"] = dispatches

    return order


@router.put("/{order_id}")
async def update_order(order_id: str, req: OrderUpdate, request: Request):
    await require_role("admin", "merchandiser")(request)
    update_data = {k: v for k, v in req.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No fields to update")
    if "status" in update_data and update_data["status"] not in ["pending", "in_progress", "completed", "cancelled"]:
        raise HTTPException(status_code=400, detail="Invalid status")
    update_data["updated_at"] = datetime.now(timezone.utc).isoformat()
    result = await db.orders.update_one({"id": order_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Order not found")
    order = await db.orders.find_one({"id": order_id}, {"_id": 0})
    return order


@router.get("/{order_id}/requirements")
async def get_order_requirements(order_id: str, request: Request):
    """Auto-calculate required raw materials based on averages"""
    await get_current_user(request)
    order = await db.orders.find_one({"id": order_id}, {"_id": 0})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    design_id = order.get("design_id")
    total_qty = order.get("total_qty", 0)

    averages = await db.averages.find({"design_id": design_id}, {"_id": 0}).to_list(100)
    requirements = []
    for avg in averages:
        material = await db.raw_materials.find_one({"id": avg["raw_material_id"]}, {"_id": 0})
        if material:
            required_qty = avg["avg_qty_per_piece"] * total_qty
            requirements.append({
                "material_id": avg["raw_material_id"],
                "material_name": material.get("name", ""),
                "unit": material.get("unit", ""),
                "avg_per_piece": avg["avg_qty_per_piece"],
                "required_qty": round(required_qty, 2),
                "available_stock": material.get("stock_qty", 0),
                "shortage": round(max(0, required_qty - material.get("stock_qty", 0)), 2)
            })

    return {"order": order, "requirements": requirements}


@router.delete("/{order_id}")
async def delete_order(order_id: str, request: Request):
    await require_role("admin")(request)
    result = await db.orders.delete_one({"id": order_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Order not found")
    return {"message": "Order deleted"}
