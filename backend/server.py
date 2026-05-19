from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

from fastapi import FastAPI
from starlette.middleware.cors import CORSMiddleware
import os
import logging
import uuid
from datetime import datetime, timezone

from database import db, client
from auth_utils import hash_password, verify_password

from routes.auth import router as auth_router
from routes.designs import router as designs_router
from routes.materials import router as materials_router
from routes.orders import router as orders_router
from routes.production import router as production_router
from routes.inventory import router as inventory_router
from routes.dispatch import router as dispatch_router
from routes.dashboard import router as dashboard_router

app = FastAPI(title="Garment ERP System")

frontend_url = os.environ.get("FRONTEND_URL", "http://localhost:3000")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[frontend_url, "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(designs_router)
app.include_router(materials_router)
app.include_router(orders_router)
app.include_router(production_router)
app.include_router(inventory_router)
app.include_router(dispatch_router)
app.include_router(dashboard_router)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


@app.on_event("startup")
async def startup():
    await db.users.create_index("email", unique=True)
    await db.designs.create_index("design_no", unique=True)
    await db.raw_materials.create_index("name")
    await db.orders.create_index("order_no", unique=True)
    await db.processes.create_index("sequence_order")
    await db.login_attempts.create_index("identifier")

    # Seed admin
    admin_email = os.environ.get("ADMIN_EMAIL", "admin@example.com")
    admin_password = os.environ.get("ADMIN_PASSWORD", "admin123")
    existing = await db.users.find_one({"email": admin_email})
    if not existing:
        await db.users.insert_one({
            "email": admin_email,
            "password_hash": hash_password(admin_password),
            "name": "Admin",
            "role": "admin",
            "created_at": datetime.now(timezone.utc).isoformat()
        })
        logger.info("Admin user seeded")
    elif not verify_password(admin_password, existing["password_hash"]):
        await db.users.update_one(
            {"email": admin_email},
            {"$set": {"password_hash": hash_password(admin_password)}}
        )

    # Seed default processes
    default_processes = [
        {"name": "Dye", "sequence_order": 1},
        {"name": "Hand", "sequence_order": 2},
        {"name": "Stitching", "sequence_order": 3},
        {"name": "Merge", "sequence_order": 4},
    ]
    for proc in default_processes:
        existing = await db.processes.find_one({"name": proc["name"]})
        if not existing:
            await db.processes.insert_one({
                "id": str(uuid.uuid4()),
                "name": proc["name"],
                "sequence_order": proc["sequence_order"],
                "created_at": datetime.now(timezone.utc).isoformat()
            })

    # Write test credentials
    os.makedirs("/app/memory", exist_ok=True)
    with open("/app/memory/test_credentials.md", "w") as f:
        f.write(f"# Test Credentials\n\n")
        f.write(f"## Admin\n- Email: {admin_email}\n- Password: {admin_password}\n- Role: admin\n\n")
        f.write(f"## Auth Endpoints\n- POST /api/auth/login\n- POST /api/auth/register\n- GET /api/auth/me\n- POST /api/auth/logout\n")

    logger.info("Startup complete - Garment ERP ready")


@app.on_event("shutdown")
async def shutdown():
    client.close()


@app.get("/api/health")
async def health():
    return {"status": "ok"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
