"""API integration tests.
conftest.py sets DATABASE_URL to a temp file before this module loads,
so the engine created at import time already points at the test DB.
"""

from backend.app.db import users
from backend.app.auth import hash_password

import json
from pathlib import Path
import pytest
from fastapi.testclient import TestClient

# These imports happen AFTER conftest.py has set DATABASE_URL
from backend.app.main import app
from backend.app.db import engine, metadata, products, orders, order_items, create_tables
from sqlalchemy import delete, insert


@pytest.fixture(autouse=True)
def reset_db():
    """Drop and recreate all tables, then seed test products."""
    metadata.drop_all(engine)
    create_tables()

    seed_file = Path(__file__).parent.parent.parent / "seed" / "seed-products.json"
    data = json.loads(seed_file.read_text(encoding="utf-8"))
    with engine.begin() as conn:
        for p in data["products"]:
            conn.execute(insert(products).values(
                id=p["id"],
                name=p["name"],
                category=p["category"],
                grade=p["grade"],
                battery=p.get("battery"),
                price=p["price"],
                stock=p["stock"],
                description=p.get("description", ""),
                image=p.get("image"),
            ))
    yield


client = TestClient(app, raise_server_exceptions=True)

@pytest.fixture
def admin_client(reset_db):
    email = "regression-admin@example.com"
    password = "RegressionAdmin123!"

    with engine.begin() as conn:
        conn.execute(
            insert(users).values(
                email=email,
                name="Test Admin",
                password_hash=hash_password(password),
                role="admin",
            )
        )

    with TestClient(
        app,
        headers={"Origin": "http://localhost:5173"},
        raise_server_exceptions=True
    ) as c:

        r = c.post(
            "/auth/admin/login",
            json={
                "email": email,
                "password": password,
            }
        )

        assert r.status_code == 200, r.text

        yield c

def test_list_products():
    r = client.get("/products")
    assert r.status_code == 200
    assert len(r.json()) == 10


def test_get_product():
    r = client.get("/products/d01")
    assert r.status_code == 200
    assert r.json()["name"] == "MacBook Air M1"


def test_product_not_found():
    r = client.get("/products/xxx")
    assert r.status_code == 404


def test_search_product():
    r = client.get("/products?search=macbook")
    assert r.status_code == 200
    assert len(r.json()) == 1


def test_filter_by_category():
    r = client.get("/products?category=laptop")
    assert r.status_code == 200
    assert all(p["category"] == "laptop" for p in r.json())


def test_filter_by_grade():
    r = client.get("/products?grade=A")
    assert r.status_code == 200
    assert all(p["grade"] == "A" for p in r.json())


def test_create_order_success():
    r = client.post("/orders", json={
        "customer_name": "Nguyen Van A",
        "customer_phone": "0901234567",
        "customer_email": "test@example.com",
        "customer_address": "123 Main St",
        "items": [{"product_id": "d01", "quantity": 1}]
    })
    assert r.status_code == 201
    data = r.json()
    assert data["code"].startswith("TO-")
    assert data["total"] > 0


def test_create_order_reduces_stock():
    client.post("/orders", json={
        "customer_name": "Test",
        "customer_phone": "0901234567",
        "customer_email": "t@t.com",
        "customer_address": "addr",
        "items": [{"product_id": "d01", "quantity": 2}]
    })
    r = client.get("/products/d01")
    assert r.json()["stock"] == 2  # was 4


def test_create_order_out_of_stock():
    # d03 stock=0
    r = client.post("/orders", json={
        "customer_name": "Test",
        "customer_phone": "0901234567",
        "customer_email": "t@t.com",
        "customer_address": "addr",
        "items": [{"product_id": "d03", "quantity": 1}]
    })
    assert r.status_code == 400


def test_create_order_over_stock():
    # d04 stock=3
    r = client.post("/orders", json={
        "customer_name": "Test",
        "customer_phone": "0901234567",
        "customer_email": "t@t.com",
        "customer_address": "addr",
        "items": [{"product_id": "d04", "quantity": 10}]
    })
    assert r.status_code == 400


def test_order_shipping_free():
    # d01 price=14_900_000 >= 500_000
    r = client.post("/orders", json={
        "customer_name": "Test",
        "customer_phone": "0901234567",
        "customer_email": "t@t.com",
        "customer_address": "addr",
        "items": [{"product_id": "d01", "quantity": 1}]
    })
    data = r.json()
    assert data["shipping_fee"] == 0
    assert data["total"] == data["subtotal"]


def test_order_shipping_charged():
    # d09 price=190_000 < 500_000
    r = client.post("/orders", json={
        "customer_name": "Test",
        "customer_phone": "0901234567",
        "customer_email": "t@t.com",
        "customer_address": "addr",
        "items": [{"product_id": "d09", "quantity": 1}]
    })
    data = r.json()
    assert data["shipping_fee"] == 30_000
    assert data["total"] == 190_000 + 30_000



def test_cancel_order_restores_stock(admin_client):
    r = client.post("/orders", json={
        "customer_name": "Test",
        "customer_phone": "0901234567",
        "customer_email": "t@t.com",
        "customer_address": "addr",
        "items": [
            {
                "product_id": "d05",
                "quantity": 2
            }
        ]
    })

    assert r.status_code == 201, r.text

    code = r.json()["code"]

    # Stock before cancellation
    assert client.get(
        "/products/d05"
    ).json()["stock"] == 6

    # Admin cancels the order
    r = admin_client.patch(
        f"/orders/{code}/status",
        json={"status": "Cancelled"}
    )

    assert r.status_code == 200, r.text

    # Stock must be restored
    assert client.get(
        "/products/d05"
    ).json()["stock"] == 8
