from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel
from typing import Optional
from datetime import datetime, timezone
from database import db
from auth_utils import get_current_user, require_role
import uuid

router = APIRouter(prefix="/api/production", tags=["production"])


class ProcessCreate(BaseModel):
    name: str
    sequence_order: int


class ProcessUpdate(BaseModel):
    name: Optional[str] = None
    sequence_order: Optional[int] = None


class BatchCreate(BaseModel):
    order_id: str
    process_id: str
    qty_in: int
    notes: str = ""


class BatchUpdate(BaseModel):
    qty_out: Optional[int] = None
    status: Optional[str] = None
    wastage: Optional[float] = None
    notes: Optional[str] = None


# --- Process CRUD ---
@router.get("/processes")
async def list_processes(request: Request):
    await get_current_user(request)
    processes = await db.processes.find({}, {"_id": 0}).sort("sequence_order", 1).to_list(100)
    return {"processes": processes}


@router.post("/processes")
async def create_process(req: ProcessCreate, request: Request):
    await require_role("admin")(request)
    process = {
        "id": str(uuid.uuid4()),
        "name": req.name,
        "sequence_order": req.sequence_order,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.processes.insert_one(process)
    process.pop("_id", None)
    return process


@router.put("/processes/{process_id}")
async def update_process(process_id: str, req: ProcessUpdate, request: Request):
    await require_role("admin")(request)
    update_data = {k: v for k, v in req.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No fields to update")
    result = await db.processes.update_one({"id": process_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Process not found")
    process = await db.processes.find_one({"id": process_id}, {"_id": 0})
    return process


@router.delete("/processes/{process_id}")
async def delete_process(process_id: str, request: Request):
    await require_role("admin")(request)
    result = await db.processes.delete_one({"id": process_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Process not found")
    return {"message": "Process deleted"}


# --- Production Batches ---
@router.get("/batches")
async def list_batches(request: Request, order_id: str = "", process_id: str = "", status: str = ""):
    await get_current_user(request)
    query = {}
    if order_id:
        query["order_id"] = order_id
    if process_id:
        query["process_id"] = process_id
    if status:
        query["status"] = status

    batches = await db.production_batches.find(query, {"_id": 0}).sort("created_at", -1).to_list(200)

    for batch in batches:
        order = await db.orders.find_one({"id": batch.get("order_id")}, {"_id": 0, "order_no": 1, "design_no": 1})
        if order:
            batch["order_no"] = order.get("order_no", "")
            batch["design_no"] = order.get("design_no", "")
        process = await db.processes.find_one({"id": batch.get("process_id")}, {"_id": 0, "name": 1})
        if process:
            batch["process_name"] = process.get("name", "")

    return {"batches": batches}


@router.post("/batches")
async def create_batch(req: BatchCreate, request: Request):
    user = await require_role("admin", "production")(request)

    order = await db.orders.find_one({"id": req.order_id})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    process = await db.processes.find_one({"id": req.process_id})
    if not process:
        raise HTTPException(status_code=404, detail="Process not found")

    # Update order status to in_progress
    if order.get("status") == "pending":
        await db.orders.update_one({"id": req.order_id}, {"$set": {"status": "in_progress"}})

    batch = {
        "id": str(uuid.uuid4()),
        "order_id": req.order_id,
        "process_id": req.process_id,
        "qty_in": req.qty_in,
        "qty_out": 0,
        "wastage": 0,
        "status": "in_progress",
        "notes": req.notes,
        "created_by": user["_id"],
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.production_batches.insert_one(batch)
    batch.pop("_id", None)
    return batch


@router.put("/batches/{batch_id}")
async def update_batch(batch_id: str, req: BatchUpdate, request: Request):
    await require_role("admin", "production")(request)
    update_data = {k: v for k, v in req.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No fields to update")
    if "status" in update_data and update_data["status"] not in ["in_progress", "completed", "on_hold"]:
        raise HTTPException(status_code=400, detail="Invalid status")
    update_data["updated_at"] = datetime.now(timezone.utc).isoformat()
    result = await db.production_batches.update_one({"id": batch_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Batch not found")
    batch = await db.production_batches.find_one({"id": batch_id}, {"_id": 0})
    return batch


@router.get("/kanban")
async def get_kanban(request: Request, order_id: str = ""):
    """Get production data organized by process for Kanban view"""
    await get_current_user(request)
    processes = await db.processes.find({}, {"_id": 0}).sort("sequence_order", 1).to_list(100)

    kanban = []
    for process in processes:
        query = {"process_id": process["id"]}
        if order_id:
            query["order_id"] = order_id
        batches = await db.production_batches.find(query, {"_id": 0}).sort("created_at", -1).to_list(100)

        for batch in batches:
            order = await db.orders.find_one({"id": batch.get("order_id")}, {"_id": 0, "order_no": 1, "design_no": 1})
            if order:
                batch["order_no"] = order.get("order_no", "")
                batch["design_no"] = order.get("design_no", "")

        total_in = sum(b.get("qty_in", 0) for b in batches)
        total_out = sum(b.get("qty_out", 0) for b in batches)

        kanban.append({
            "process": process,
            "batches": batches,
            "total_in": total_in,
            "total_out": total_out,
            "wip": total_in - total_out
        })

    return {"kanban": kanban}
