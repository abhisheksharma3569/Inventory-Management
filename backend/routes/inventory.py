from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel
from typing import Optional
from datetime import datetime, timezone
from database import db
from auth_utils import get_current_user, require_role
import uuid

router = APIRouter(prefix="/api/inventory", tags=["inventory"])


class TransactionCreate(BaseModel):
    type: str  # issue or receive
    material_id: str
    qty: float
    process_id: str = ""
    order_id: str = ""
    notes: str = ""


@router.get("")
async def list_transactions(request: Request, type: str = "", material_id: str = "", skip: int = 0, limit: int = 100):
    await get_current_user(request)
    query = {}
    if type:
        query["type"] = type
    if material_id:
        query["material_id"] = material_id

    txns = await db.inventory_transactions.find(query, {"_id": 0}).sort("timestamp", -1).skip(skip).limit(limit).to_list(limit)
    total = await db.inventory_transactions.count_documents(query)

    for txn in txns:
        material = await db.raw_materials.find_one({"id": txn.get("material_id")}, {"_id": 0, "name": 1, "unit": 1})
        if material:
            txn["material_name"] = material.get("name", "")
            txn["material_unit"] = material.get("unit", "")
        if txn.get("process_id"):
            process = await db.processes.find_one({"id": txn["process_id"]}, {"_id": 0, "name": 1})
            if process:
                txn["process_name"] = process.get("name", "")
        if txn.get("order_id"):
            order = await db.orders.find_one({"id": txn["order_id"]}, {"_id": 0, "order_no": 1})
            if order:
                txn["order_no"] = order.get("order_no", "")

    return {"transactions": txns, "total": total}


@router.post("")
async def create_transaction(req: TransactionCreate, request: Request):
    user = await require_role("admin", "inventory")(request)

    if req.type not in ["issue", "receive"]:
        raise HTTPException(status_code=400, detail="Type must be 'issue' or 'receive'")

    material = await db.raw_materials.find_one({"id": req.material_id})
    if not material:
        raise HTTPException(status_code=404, detail="Material not found")

    # Update stock
    if req.type == "issue":
        if material.get("stock_qty", 0) < req.qty:
            raise HTTPException(status_code=400, detail="Insufficient stock")
        await db.raw_materials.update_one(
            {"id": req.material_id},
            {"$inc": {"stock_qty": -req.qty}}
        )
    else:  # receive
        await db.raw_materials.update_one(
            {"id": req.material_id},
            {"$inc": {"stock_qty": req.qty}}
        )

    txn = {
        "id": str(uuid.uuid4()),
        "type": req.type,
        "material_id": req.material_id,
        "qty": req.qty,
        "process_id": req.process_id,
        "order_id": req.order_id,
        "notes": req.notes,
        "created_by": user["_id"],
        "timestamp": datetime.now(timezone.utc).isoformat()
    }
    await db.inventory_transactions.insert_one(txn)
    txn.pop("_id", None)
    return txn
