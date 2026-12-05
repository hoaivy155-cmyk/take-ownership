"""FastAPI application entry point."""
from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

import os
from fastapi import Request
from fastapi.responses import JSONResponse

from .db import create_tables
from .routes.products import router as products_router
from .routes.orders import router as orders_router
from .routes.auth import router as auth_router

app = FastAPI(title="Take Ownership API")

TRUSTED_ORIGINS = {
    origin.strip()
    for origin in os.environ.get(
        "TRUSTED_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173"
    ).split(",")
    if origin.strip()
}

SAFE_METHODS = {"GET", "HEAD", "OPTIONS"}


@app.middleware("http")
async def csrf_protection(request: Request, call_next):

    if request.method not in SAFE_METHODS:
        origin = request.headers.get("origin")
        has_auth_cookie = "auth_token" in request.cookies
        is_auth_route = request.url.path.startswith("/auth/")

        if (
            origin is not None
            and origin not in TRUSTED_ORIGINS
        ):
            return JSONResponse(
                status_code=403,
                content={"detail": "Untrusted origin"}
            )

        if (
            (has_auth_cookie or is_auth_route)
            and origin is None
        ):
            return JSONResponse(
                status_code=403,
                content={"detail": "Missing origin"}
            )

    return await call_next(request)

app.add_middleware(
    CORSMiddleware,
    allow_origins=sorted(TRUSTED_ORIGINS),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve seed images
SEED_IMAGES_DIR = Path(__file__).parent.parent.parent / "seed" / "images"
if SEED_IMAGES_DIR.exists():
    app.mount("/images", StaticFiles(directory=str(SEED_IMAGES_DIR)), name="images")

app.include_router(auth_router)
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
