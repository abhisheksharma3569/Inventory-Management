# -*- coding: utf-8 -*-
"""
Seed sample data into MongoDB for testing
Run with: python seed_data.py
"""
import asyncio
from datetime import datetime, timezone, timedelta
from dotenv import load_dotenv
from pathlib import Path
import os

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

from database import db
from auth_utils import hash_password
import uuid

async def seed_data():
    print("Starting data seed...\n")

    # Clear existing test data (optional - comment out to keep existing data)
    print("Clearing collections...")
    await db.designs.delete_many({})
    await db.raw_materials.delete_many({})
    await db.orders.delete_many({})
    await db.production.delete_many({})
    print("Collections cleared\n")
    
    # ==================== DESIGNS ====================
    print("[DESIGNS] Seeding designs...")
    designs = [
        {
            "design_no": "DSN-001",
            "design_name": "Classic T-Shirt",
            "description": "Basic round neck t-shirt",
            "category": "casual",
            "colors_available": ["White", "Black", "Navy", "Red"],
            "sizes": ["XS", "S", "M", "L", "XL", "XXL"],
            "status": "approved",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "design_no": "DSN-002",
            "design_name": "Polo Shirt",
            "description": "Premium polo with collar",
            "category": "formal",
            "colors_available": ["Navy", "White", "Maroon", "Green"],
            "sizes": ["S", "M", "L", "XL"],
            "status": "approved",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "design_no": "DSN-003",
            "design_name": "Denim Jacket",
            "description": "Classic denim jacket",
            "category": "outerwear",
            "colors_available": ["Light Blue", "Dark Blue", "Black"],
            "sizes": ["XS", "S", "M", "L", "XL"],
            "status": "approved",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "design_no": "DSN-004",
            "design_name": "Summer Dress",
            "description": "Lightweight summer dress",
            "category": "casual",
            "colors_available": ["Floral", "Striped", "Solid Pink", "Solid Yellow"],
            "sizes": ["XS", "S", "M", "L", "XL"],
            "status": "approved",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "design_no": "DSN-005",
            "design_name": "Sports Track Suit",
            "description": "Comfortable track suit for sports",
            "category": "sports",
            "colors_available": ["Black", "Navy", "Gray", "Green"],
            "sizes": ["S", "M", "L", "XL"],
            "status": "in_review",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
    ]
    result = await db.designs.insert_many(designs)
    print(f"[DESIGNS] Created {len(result.inserted_ids)} designs\n")

    # ==================== RAW MATERIALS ====================
    print("[MATERIALS] Seeding raw materials...")
    materials = [
        {
            "id": str(uuid.uuid4()),
            "name": "Cotton Fabric 100%",
            "category": "fabric",
            "supplier": "TextileCorp Ltd",
            "price_per_unit": 5.50,
            "unit": "meter",
            "stock_qty": 1000,
            "reorder_level": 200,
            "status": "active",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Polyester Fabric",
            "category": "fabric",
            "supplier": "PolyTex Industries",
            "price_per_unit": 3.75,
            "unit": "meter",
            "stock_qty": 800,
            "reorder_level": 150,
            "status": "active",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Button (Shirt)",
            "category": "accessories",
            "supplier": "ButtonMasters",
            "price_per_unit": 0.15,
            "unit": "piece",
            "stock_qty": 50000,
            "reorder_level": 5000,
            "status": "active",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Zipper 20cm",
            "category": "accessories",
            "supplier": "ZipperWorld",
            "price_per_unit": 0.45,
            "unit": "piece",
            "stock_qty": 15000,
            "reorder_level": 2000,
            "status": "active",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Elastic Band",
            "category": "accessories",
            "supplier": "ElasticSupplies",
            "price_per_unit": 0.20,
            "unit": "meter",
            "stock_qty": 5000,
            "reorder_level": 500,
            "status": "active",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Denim Fabric",
            "category": "fabric",
            "supplier": "DenimCo",
            "price_per_unit": 8.99,
            "unit": "meter",
            "stock_qty": 600,
            "reorder_level": 100,
            "status": "active",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Thread (Spool)",
            "category": "accessories",
            "supplier": "ThreadSupply",
            "price_per_unit": 1.25,
            "unit": "spool",
            "stock_qty": 500,
            "reorder_level": 50,
            "status": "active",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Label Fabric",
            "category": "accessories",
            "supplier": "LabelPro",
            "price_per_unit": 0.05,
            "unit": "piece",
            "stock_qty": 100000,
            "reorder_level": 10000,
            "status": "active",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Wool Blend Fabric",
            "category": "fabric",
            "supplier": "WoolTex",
            "price_per_unit": 12.50,
            "unit": "meter",
            "stock_qty": 5,
            "reorder_level": 50,
            "status": "low_stock",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Velcro Strip",
            "category": "accessories",
            "supplier": "VelcroWorld",
            "price_per_unit": 0.35,
            "unit": "meter",
            "stock_qty": 3000,
            "reorder_level": 300,
            "status": "active",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
    ]
    result = await db.raw_materials.insert_many(materials)
    print(f"[MATERIALS] Created {len(result.inserted_ids)} materials\n")

    # ==================== ORDERS ====================
    print("[ORDERS] Seeding orders...")
    orders = [
        {
            "id": str(uuid.uuid4()),
            "order_no": "ORD-001",
            "design_id": "DSN-001",
            "design_no": "DSN-001",
            "total_qty": 500,
            "colors": ["White", "Black", "Navy", "Red"],
            "sizes": ["S", "M", "L", "XL"],
            "status": "in_progress",
            "notes": "",
            "dispatched_qty": 0,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "order_no": "ORD-002",
            "design_id": "DSN-002",
            "design_no": "DSN-002",
            "total_qty": 300,
            "colors": ["Navy", "White", "Maroon"],
            "sizes": ["S", "M", "L", "XL"],
            "status": "pending",
            "notes": "",
            "dispatched_qty": 0,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "order_no": "ORD-003",
            "design_id": "DSN-003",
            "design_no": "DSN-003",
            "total_qty": 150,
            "colors": ["Light Blue", "Dark Blue", "Black"],
            "sizes": ["XS", "S", "M", "L", "XL"],
            "status": "pending",
            "notes": "",
            "dispatched_qty": 0,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "order_no": "ORD-004",
            "design_id": "DSN-004",
            "design_no": "DSN-004",
            "total_qty": 200,
            "colors": ["Floral", "Striped", "Solid Pink"],
            "sizes": ["XS", "S", "M", "L", "XL"],
            "status": "completed",
            "notes": "",
            "dispatched_qty": 200,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "order_no": "ORD-005",
            "design_id": "DSN-005",
            "design_no": "DSN-005",
            "total_qty": 250,
            "colors": ["Black", "Navy", "Gray"],
            "sizes": ["S", "M", "L", "XL"],
            "status": "pending",
            "notes": "",
            "dispatched_qty": 0,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
    ]
    result = await db.orders.insert_many(orders)
    print(f"[ORDERS] Created {len(result.inserted_ids)} orders\n")
    
    # ==================== PRODUCTION ====================
    print("[PRODUCTION] Seeding production data...")
    production = [
        {
            "order_no": "ORD-001",
            "stage": "cutting",
            "status": "completed",
            "quantity_processed": 500,
            "started_at": (datetime.now(timezone.utc) - timedelta(days=8)).isoformat(),
            "completed_at": (datetime.now(timezone.utc) - timedelta(days=7)).isoformat(),
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "order_no": "ORD-001",
            "stage": "sewing",
            "status": "in_progress",
            "quantity_processed": 450,
            "started_at": (datetime.now(timezone.utc) - timedelta(days=6)).isoformat(),
            "completed_at": None,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "order_no": "ORD-004",
            "stage": "cutting",
            "status": "completed",
            "quantity_processed": 200,
            "started_at": (datetime.now(timezone.utc) - timedelta(days=5)).isoformat(),
            "completed_at": (datetime.now(timezone.utc) - timedelta(days=4)).isoformat(),
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "order_no": "ORD-004",
            "stage": "sewing",
            "status": "completed",
            "quantity_processed": 200,
            "started_at": (datetime.now(timezone.utc) - timedelta(days=4)).isoformat(),
            "completed_at": (datetime.now(timezone.utc) - timedelta(days=3)).isoformat(),
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "order_no": "ORD-004",
            "stage": "finishing",
            "status": "completed",
            "quantity_processed": 200,
            "started_at": (datetime.now(timezone.utc) - timedelta(days=3)).isoformat(),
            "completed_at": (datetime.now(timezone.utc) - timedelta(days=2)).isoformat(),
            "created_at": datetime.now(timezone.utc).isoformat()
        }
    ]
    result = await db.production.insert_many(production)
    print(f"[PRODUCTION] Created {len(result.inserted_ids)} production records\n")

    # ==================== PROCESSES/AVERAGES ====================
    print("[PROCESSES] Seeding production processes...")
    processes = [
        {
            "id": "proc-dye",
            "name": "Dye",
            "sequence_order": 1,
            "average_time_hours": 8,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": "proc-cut",
            "name": "Cut",
            "sequence_order": 2,
            "average_time_hours": 4,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": "proc-sew",
            "name": "Sew",
            "sequence_order": 3,
            "average_time_hours": 6,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": "proc-finish",
            "name": "Finish",
            "sequence_order": 4,
            "average_time_hours": 3,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": "proc-qc",
            "name": "Quality Check",
            "sequence_order": 5,
            "average_time_hours": 2,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
    ]
    result = await db.processes.insert_many(processes)
    print(f"[PROCESSES] Created {len(result.inserted_ids)} processes\n")

    # ==================== PRODUCTION BATCHES ====================
    print("[BATCHES] Seeding production batches...")
    batches = [
        {
            "order_no": "ORD-001",
            "process_id": "proc-cut",
            "status": "completed",
            "qty_in": 500,
            "qty_out": 500,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "order_no": "ORD-001",
            "process_id": "proc-sew",
            "status": "in_progress",
            "qty_in": 500,
            "qty_out": 450,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
    ]
    result = await db.production_batches.insert_many(batches)
    print(f"[BATCHES] Created {len(result.inserted_ids)} batches\n")

    # ==================== DISPATCHES ====================
    print("[DISPATCHES] Seeding dispatches...")
    dispatches = [
        {
            "order_no": "ORD-004",
            "dispatch_date": (datetime.now(timezone.utc) - timedelta(days=1)).isoformat(),
            "qty_dispatched": 200,
            "status": "completed",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
    ]
    result = await db.dispatches.insert_many(dispatches)
    print(f"[DISPATCHES] Created {len(result.inserted_ids)} dispatches\n")

    print("[SUCCESS] Data seeding completed successfully!\n")
    print("[SUMMARY]:")
    print(f"  - Designs: {len(designs)}")
    print(f"  - Materials: {len(materials)}")
    print(f"  - Orders: {len(orders)}")
    print(f"  - Production Records: {len(production)}")
    print(f"  - Processes: {len(processes)}")
    print(f"  - Production Batches: {len(batches)}")
    print(f"  - Dispatches: {len(dispatches)}")

if __name__ == "__main__":
    asyncio.run(seed_data())
