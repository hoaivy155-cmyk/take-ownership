"""FastAPI application entry point."""
from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from .db import create_tables
from .routes.products import router as products_router
from .routes.orders import router as orders_router

app = FastAPI(title="Take Ownership API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve seed images
SEED_IMAGES_DIR = Path(__file__).parent.parent.parent / "seed" / "images"
if SEED_IMAGES_DIR.exists():
    app.mount("/images", StaticFiles(directory=str(SEED_IMAGES_DIR)), name="images")

app.include_router(products_router)
app.include_router(orders_router)


@app.on_event("startup")
def startup():
    create_tables()
    # Auto-seed if database is empty
    from sqlalchemy import select, func
    from .db import engine, products as products_table
    with engine.connect() as conn:
        count = conn.execute(select(func.count()).select_from(products_table)).scalar()
    if count == 0:
        from backend.seed import run_seed
        run_seed()


@app.get("/health")
def health():
    return {"status": "ok"}
