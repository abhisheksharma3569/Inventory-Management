from fastapi import APIRouter, Request
from database import db
from auth_utils import get_current_user

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


@router.get("/stats")
async def get_dashboard_stats(request: Request):
    await get_current_user(request)

    total_orders = await db.orders.count_documents({})
    pending_orders = await db.orders.count_documents({"status": "pending"})
    in_progress_orders = await db.orders.count_documents({"status": "in_progress"})
    completed_orders = await db.orders.count_documents({"status": "completed"})

    total_materials = await db.raw_materials.count_documents({})
    low_stock = await db.raw_materials.count_documents({"stock_qty": {"$lte": 10}})

    total_designs = await db.designs.count_documents({})
    total_dispatches = await db.dispatches.count_documents({})

    # Active production batches
    active_batches = await db.production_batches.count_documents({"status": "in_progress"})

    # WIP summary
    processes = await db.processes.find({}, {"_id": 0}).sort("sequence_order", 1).to_list(100)
    wip_summary = []
    for proc in processes:
        batches = await db.production_batches.find(
            {"process_id": proc["id"]}, {"_id": 0, "qty_in": 1, "qty_out": 1}
        ).to_list(1000)
        total_in = sum(b.get("qty_in", 0) for b in batches)
        total_out = sum(b.get("qty_out", 0) for b in batches)
        wip_summary.append({
            "process": proc["name"],
            "process_id": proc["id"],
            "total_in": total_in,
            "total_out": total_out,
            "wip": total_in - total_out
        })

    # Recent orders
    recent_orders = await db.orders.find({}, {"_id": 0}).sort("created_at", -1).limit(10).to_list(10)

    # Recent transactions
    recent_txns = await db.inventory_transactions.find({}, {"_id": 0}).sort("timestamp", -1).limit(10).to_list(10)
    for txn in recent_txns:
        material = await db.raw_materials.find_one({"id": txn.get("material_id")}, {"_id": 0, "name": 1})
        if material:
            txn["material_name"] = material.get("name", "")

    return {
        "total_orders": total_orders,
        "pending_orders": pending_orders,
        "in_progress_orders": in_progress_orders,
        "completed_orders": completed_orders,
        "total_materials": total_materials,
        "low_stock_count": low_stock,
        "total_designs": total_designs,
        "total_dispatches": total_dispatches,
        "active_batches": active_batches,
        "wip_summary": wip_summary,
        "recent_orders": recent_orders,
        "recent_transactions": recent_txns,
    }
