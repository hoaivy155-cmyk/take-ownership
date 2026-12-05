"""Product routes."""
from pathlib import Path
from fastapi import APIRouter, HTTPException, Query, Depends, Request
from fastapi.responses import FileResponse
from sqlalchemy import select, update, delete, insert
from pydantic import BaseModel
from typing import Optional

from ..db import engine, products
from ..dependencies import require_admin

router = APIRouter(prefix="/products", tags=["products"])

SEED_IMAGES_DIR = Path(__file__).parent.parent.parent.parent / "seed" / "images"


class ProductCreate(BaseModel):
    name: str
    category: str
    grade: str
    battery: Optional[int] = None
    price: int
    stock: int
    description: str = ""
    image: Optional[str] = None


class ProductUpdate(BaseModel):
    name: Optional[str] = None
    category: Optional[str] = None
    grade: Optional[str] = None
    battery: Optional[int] = None
    price: Optional[int] = None
    stock: Optional[int] = None
    description: Optional[str] = None
    image: Optional[str] = None


def row_to_dict(row) -> dict:
    return dict(row._mapping)


@router.get("")
def list_products(
    search: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    grade: Optional[str] = Query(None),
    sort: Optional[str] = Query(None),
):
    stmt = select(products)
    with engine.connect() as conn:
        rows = conn.execute(stmt).fetchall()

    result = [row_to_dict(r) for r in rows]

    if search:
        q = search.lower()
        result = [p for p in result if q in p["name"].lower()]

    if category:
        result = [p for p in result if p["category"] == category]

    if grade:
        result = [p for p in result if p["grade"] == grade]

    if sort == "price_asc":
        result.sort(key=lambda p: p["price"])
    elif sort == "price_desc":
        result.sort(key=lambda p: p["price"], reverse=True)
    elif sort == "battery_asc":
        result.sort(key=lambda p: (p["battery"] is None, p["battery"] or 0))
    elif sort == "battery_desc":
        result.sort(key=lambda p: (p["battery"] is None, -(p["battery"] or 0)))

    return result


@router.get("/images")
def list_images():
    """Return list of available seed images."""
    if not SEED_IMAGES_DIR.exists():
        return []
    imgs = [f.name for f in SEED_IMAGES_DIR.iterdir() if f.suffix in (".jpg", ".jpeg", ".png", ".webp")]
    return sorted(imgs)


@router.get("/{product_id}")
def get_product(product_id: str):
    stmt = select(products).where(products.c.id == product_id)
    with engine.connect() as conn:
        row = conn.execute(stmt).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Product not found")
    return row_to_dict(row)


@router.post("", status_code=201)
def create_product(
    data: ProductCreate,
    _admin: dict = Depends(require_admin)
):
    import uuid
    new_id = "p" + uuid.uuid4().hex[:8]
    stmt = insert(products).values(
        id=new_id,
        name=data.name,
        category=data.category,
        grade=data.grade,
        battery=data.battery,
        price=data.price,
        stock=data.stock,
        description=data.description,
        image=data.image,
    )
    with engine.begin() as conn:
        conn.execute(stmt)
    return get_product(new_id)


@router.put("/{product_id}")
def update_product(
    product_id: str,
    data: ProductUpdate,
    _admin: dict = Depends(require_admin)
):
    changes = {k: v for k, v in data.model_dump().items() if v is not None}
    if not changes:
        raise HTTPException(status_code=400, detail="No fields to update")
    stmt = update(products).where(products.c.id == product_id).values(**changes)
    with engine.begin() as conn:
        result = conn.execute(stmt)
    if result.rowcount == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    return get_product(product_id)

@router.delete("/{product_id}", status_code=204)
def delete_product(
    product_id: str,
    _admin: dict = Depends(require_admin)
):
    stmt = delete(products).where(products.c.id == product_id)
    with engine.begin() as conn:
        result = conn.execute(stmt)
    if result.rowcount == 0:
        raise HTTPException(status_code=404, detail="Product not found")
