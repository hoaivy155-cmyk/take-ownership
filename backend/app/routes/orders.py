"""Order routes."""
import uuid
from fastapi import APIRouter, HTTPException, Query, Depends
from sqlalchemy import select, insert, update
from pydantic import BaseModel
from typing import Optional, List

from ..db import engine, products, orders, order_items
from ..rules import calculate_total, check_stock

from ..dependencies import (
    get_current_user_optional,
    get_current_user,
    require_admin,
)

router = APIRouter(prefix="/orders", tags=["orders"])


class OrderItem(BaseModel):
    product_id: str
    quantity: int


class OrderCreate(BaseModel):
    customer_name: str
    customer_phone: str
    customer_email: str
    customer_address: str
    items: List[OrderItem]

class OrderLookup(BaseModel):
    order_code: str
    phone: str

def row_to_dict(row) -> dict:
    return dict(row._mapping)


@router.get("")
def list_orders(
    phone: Optional[str] = Query(None),
    _admin: dict = Depends(require_admin)
):
    stmt = select(orders).order_by(orders.c.created_at.desc())
    with engine.connect() as conn:
        order_rows = conn.execute(stmt).fetchall()

    result = []
    for order_row in order_rows:
        o = row_to_dict(order_row)
        o["created_at"] = str(o["created_at"]) if o.get("created_at") else ""

        if phone and o["customer_phone"] != phone:
            continue

        items_stmt = select(order_items).where(order_items.c.order_id == o["id"])
        with engine.connect() as conn2:
            item_rows = conn2.execute(items_stmt).fetchall()
        o["items"] = [row_to_dict(r) for r in item_rows]
        result.append(o)
    return result


def _get_order_data(order_code: str):
    stmt = select(orders).where(orders.c.code == order_code)
    with engine.connect() as conn:
        row = conn.execute(stmt).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Order not found")
    o = row_to_dict(row)
    o["created_at"] = str(o["created_at"]) if o.get("created_at") else ""

    items_stmt = select(order_items).where(order_items.c.order_id == o["id"])
    with engine.connect() as conn2:
        item_rows = conn2.execute(items_stmt).fetchall()
    o["items"] = [row_to_dict(r) for r in item_rows]
    return o

@router.get("/mine")
def list_my_orders(
    user: dict = Depends(get_current_user)
):
    if user["role"] != "customer":
        raise HTTPException(
            status_code=403,
            detail="Customer access required"
        )

    stmt = (
        select(orders)
        .where(orders.c.user_id == user["id"])
        .order_by(orders.c.created_at.desc())
    )

    with engine.connect() as conn:
        order_rows = conn.execute(stmt).fetchall()

        result = []

        for order_row in order_rows:
            o = row_to_dict(order_row)

            o["created_at"] = (
                str(o["created_at"])
                if o.get("created_at") else ""
            )

            items_stmt = select(order_items).where(
                order_items.c.order_id == o["id"]
            )

            item_rows = conn.execute(items_stmt).fetchall()

            o["items"] = [
                row_to_dict(r) for r in item_rows
            ]

            result.append(o)

    return result


@router.post("/lookup")
def lookup_order(data: OrderLookup):
    code = data.order_code.strip().upper()
    phone = data.phone.strip()

    if not code or not phone:
        raise HTTPException(
            status_code=400,
            detail="Order code and phone are required"
        )

    stmt = select(orders).where(
        orders.c.code == code,
        orders.c.customer_phone == phone,
        orders.c.user_id.is_(None),
    )

    with engine.connect() as conn:
        row = conn.execute(stmt).fetchone()

    if row is None:
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    order = _get_order_data(code)

    return {
        "code": order["code"],
        "status": order["status"],
        "created_at": order["created_at"],
        "subtotal": order["subtotal"],
        "shipping_fee": order["shipping_fee"],
        "total": order["total"],
        "items": [
            {
                "product_name": item["product_name"],
                "quantity": item["quantity"],
                "unit_price": item["unit_price"],
            }
            for item in order["items"]
        ],
    }


@router.get("/{order_code}")
def get_order(
    order_code: str,
    user: dict = Depends(get_current_user)
):
    order = _get_order_data(order_code)

    if user["role"] == "admin":
        return order

    if order.get("user_id") != user["id"]:
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    return order

@router.post("", status_code=201)
def create_order(
    data: OrderCreate,
    user: Optional[dict] = Depends(get_current_user_optional)
):
    if user is not None and user["role"] != "customer":
        raise HTTPException(
            status_code=403,
            detail="Only customers can place orders"
        )

    if not data.items:
        raise HTTPException(status_code=400, detail="Order must have at least one item")

    with engine.begin() as conn:
        # Validate & compute subtotal
        subtotal = 0
        item_details = []
        for item in data.items:
            stmt = select(products).where(products.c.id == item.product_id)
            product_row = conn.execute(stmt).fetchone()
            if not product_row:
                raise HTTPException(status_code=404, detail=f"Product {item.product_id} not found")
            p = row_to_dict(product_row)
            if not check_stock(p["stock"], item.quantity):
                raise HTTPException(
                    status_code=400,
                    detail=f"Insufficient stock for {p['name']} (available: {p['stock']})"
                )
            subtotal += p["price"] * item.quantity
            item_details.append({"product": p, "quantity": item.quantity})

        shipping_fee, total = calculate_total(subtotal)
        order_code = "TO-" + uuid.uuid4().hex[:8].upper()

        # Insert order
        stmt = insert(orders).values(
            code=order_code,
            customer_name=data.customer_name,
            customer_phone=data.customer_phone,
            customer_email=data.customer_email,
            customer_address=data.customer_address,
            subtotal=subtotal,
            shipping_fee=shipping_fee,
            total=total,
            status="New",
            user_id=user["id"] if user is not None else None,
        )
        result = conn.execute(stmt)
        order_id = result.inserted_primary_key[0]

        # Insert items and reduce stock
        for detail in item_details:
            p = detail["product"]
            qty = detail["quantity"]
            conn.execute(insert(order_items).values(
                order_id=order_id,
                product_id=p["id"],
                product_name=p["name"],
                quantity=qty,
                unit_price=p["price"],
            ))
            conn.execute(
                update(products)
                .where(products.c.id == p["id"])
                .values(stock=p["stock"] - qty)
            )

    return _get_order_data(order_code)


@router.patch("/{order_code}/status")
def update_order_status(
    order_code: str,
    payload: dict,
    _admin: dict = Depends(require_admin)
):
    new_status = payload.get("status")
    valid_statuses = ["New", "Shipping", "Completed", "Cancelled"]
    if new_status not in valid_statuses:
        raise HTTPException(status_code=400, detail=f"Invalid status. Must be one of {valid_statuses}")

    stmt = select(orders).where(orders.c.code == order_code)
    with engine.connect() as conn:
        row = conn.execute(stmt).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Order not found")

    old_order = row_to_dict(row)
    old_status = old_order["status"]

    with engine.begin() as conn:
        conn.execute(
            update(orders).where(orders.c.code == order_code).values(status=new_status)
        )
        # If cancelling, restore stock
        if new_status == "Cancelled" and old_status != "Cancelled":
            items_stmt = select(order_items).where(order_items.c.order_id == old_order["id"])
            item_rows = conn.execute(items_stmt).fetchall()
            for item_row in item_rows:
                item = row_to_dict(item_row)
                prod_stmt = select(products).where(products.c.id == item["product_id"])
                prod_row = conn.execute(prod_stmt).fetchone()
                if prod_row:
                    p = row_to_dict(prod_row)
                    conn.execute(
                        update(products)
                        .where(products.c.id == item["product_id"])
                        .values(stock=p["stock"] + item["quantity"])
                    )

    return _get_order_data(order_code)
