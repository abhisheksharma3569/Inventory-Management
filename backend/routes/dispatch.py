from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel
from typing import Optional
from datetime import datetime, timezone
from database import db
from auth_utils import get_current_user, require_role
import uuid

router = APIRouter(prefix="/api/dispatches", tags=["dispatches"])


class DispatchCreate(BaseModel):
    order_id: str
    dispatched_qty: int
    notes: str = ""


@router.get("")
async def list_dispatches(request: Request, order_id: str = "", skip: int = 0, limit: int = 50):
    await get_current_user(request)
    query = {}
    if order_id:
        query["order_id"] = order_id

    dispatches = await db.dispatches.find(query, {"_id": 0}).sort("date", -1).skip(skip).limit(limit).to_list(limit)
    total = await db.dispatches.count_documents(query)

    for d in dispatches:
        order = await db.orders.find_one({"id": d.get("order_id")}, {"_id": 0, "order_no": 1, "design_no": 1, "total_qty": 1})
        if order:
            d["order_no"] = order.get("order_no", "")
            d["design_no"] = order.get("design_no", "")
            d["total_qty"] = order.get("total_qty", 0)

    return {"dispatches": dispatches, "total": total}


@router.post("")
async def create_dispatch(req: DispatchCreate, request: Request):
    user = await require_role("admin", "merchandiser")(request)

    order = await db.orders.find_one({"id": req.order_id})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    current_dispatched = order.get("dispatched_qty", 0)
    total_qty = order.get("total_qty", 0)

    if current_dispatched + req.dispatched_qty > total_qty:
        raise HTTPException(status_code=400, detail=f"Cannot dispatch more than order qty. Remaining: {total_qty - current_dispatched}")

    dispatch = {
        "id": str(uuid.uuid4()),
        "order_id": req.order_id,
        "dispatched_qty": req.dispatched_qty,
        "notes": req.notes,
        "created_by": user["_id"],
        "date": datetime.now(timezone.utc).isoformat()
    }
    await db.dispatches.insert_one(dispatch)

    new_dispatched = current_dispatched + req.dispatched_qty
    update = {"dispatched_qty": new_dispatched}
    if new_dispatched >= total_qty:
        update["status"] = "completed"
    await db.orders.update_one({"id": req.order_id}, {"$set": update})

    dispatch.pop("_id", None)
    return dispatch
