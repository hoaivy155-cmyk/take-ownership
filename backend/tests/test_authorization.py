
import pytest

from fastapi.testclient import TestClient
from sqlalchemy import insert, update

from backend.app.main import app
from backend.app import db
from backend.app.auth import hash_password


ORIGIN = "http://localhost:5173"

PASSWORD = "AuthorizationTest123!"

ORDER = {
    "customer_name": "Test Customer",
    "customer_phone": "0901234567",
    "customer_email": "buyer@example.com",
    "customer_address": "Test Address",
    "items": [
        {
            "product_id": "test-product",
            "quantity": 1,
        }
    ],
}


@pytest.fixture
def clients():
    db.metadata.drop_all(db.engine)
    db.create_tables()

    with db.engine.begin() as conn:
        conn.execute(
            insert(db.products).values(
                id="test-product",
                name="Test Laptop",
                category="laptop",
                grade="A",
                price=1000000,
                stock=20,
                description="Test product",
            )
        )

        hashed = hash_password(PASSWORD)

        for email, role in [
            ("customer1@example.com", "customer"),
            ("customer2@example.com", "customer"),
            ("admin@example.com", "admin"),
        ]:
            conn.execute(
                insert(db.users).values(
                    email=email,
                    name="Test User",
                    password_hash=hashed,
                    role=role,
                )
            )

    headers = {"Origin": ORIGIN}

    with (
        TestClient(app, headers=headers) as guest,
        TestClient(app, headers=headers) as customer1,
        TestClient(app, headers=headers) as customer2,
        TestClient(app, headers=headers) as admin,
    ):
        for client, email, endpoint in [
            (
                customer1,
                "customer1@example.com",
                "/auth/login",
            ),
            (
                customer2,
                "customer2@example.com",
                "/auth/login",
            ),
            (
                admin,
                "admin@example.com",
                "/auth/admin/login",
            ),
        ]:
            r = client.post(
                endpoint,
                json={
                    "email": email,
                    "password": PASSWORD,
                },
            )

            assert r.status_code == 200, r.text

        yield guest, customer1, customer2, admin


def place_order(client):
    r = client.post("/orders", json=ORDER)

    assert r.status_code == 201, r.text

    return r.json()


# =========================
# Product authorization
# =========================

def test_guest_can_view_products(clients):
    guest, _, _, _ = clients

    assert guest.get("/products").status_code == 200


def test_guest_cannot_delete_product(clients):
    guest, _, _, _ = clients

    r = guest.delete("/products/test-product")

    assert r.status_code == 401


def test_customer_cannot_delete_product(clients):
    _, customer, _, _ = clients

    r = customer.delete("/products/test-product")

    assert r.status_code == 403


def test_admin_can_delete_product(clients):
    _, _, _, admin = clients

    r = admin.delete("/products/test-product")

    assert r.status_code == 204


# =========================
# Order creation
# =========================

def test_guest_checkout(clients):
    guest, _, _, _ = clients

    order = place_order(guest)

    assert order["user_id"] is None


def test_customer_checkout(clients):
    _, customer, _, _ = clients

    user = customer.get("/auth/me").json()
    order = place_order(customer)

    assert order["user_id"] == user["id"]


def test_admin_cannot_checkout(clients):
    _, _, _, admin = clients

    r = admin.post("/orders", json=ORDER)

    assert r.status_code == 403


# =========================
# Order authorization
# =========================

def test_guest_cannot_list_orders(clients):
    guest, _, _, _ = clients

    assert guest.get("/orders").status_code == 401


def test_customer_cannot_list_all_orders(clients):
    _, customer, _, _ = clients

    assert customer.get("/orders").status_code == 403


def test_admin_can_list_orders(clients):
    guest, _, _, admin = clients

    place_order(guest)

    r = admin.get("/orders")

    assert r.status_code == 200
    assert len(r.json()) == 1


def test_customer_can_view_own_order(clients):
    _, customer, _, _ = clients

    order = place_order(customer)

    r = customer.get(f"/orders/{order['code']}")

    assert r.status_code == 200


def test_customer_cannot_view_other_order(clients):
    _, customer1, customer2, _ = clients

    order = place_order(customer1)

    r = customer2.get(f"/orders/{order['code']}")

    assert r.status_code == 404


def test_admin_can_view_customer_order(clients):
    _, customer, _, admin = clients

    order = place_order(customer)

    r = admin.get(f"/orders/{order['code']}")

    assert r.status_code == 200


def test_guest_cannot_update_status(clients):
    guest, customer, _, _ = clients

    order = place_order(customer)

    r = guest.patch(
        f"/orders/{order['code']}/status",
        json={"status": "Shipping"},
    )

    assert r.status_code == 401


def test_customer_cannot_update_status(clients):
    _, customer, _, _ = clients

    order = place_order(customer)

    r = customer.patch(
        f"/orders/{order['code']}/status",
        json={"status": "Shipping"},
    )

    assert r.status_code == 403


def test_admin_can_update_status(clients):
    _, customer, _, admin = clients

    order = place_order(customer)

    r = admin.patch(
        f"/orders/{order['code']}/status",
        json={"status": "Shipping"},
    )

    assert r.status_code == 200
    assert r.json()["status"] == "Shipping"


# =========================
# Personal order history
# =========================

def test_customer_only_sees_own_orders(clients):
    guest, customer1, customer2, _ = clients

    own_order = place_order(customer1)
    place_order(customer2)
    place_order(guest)

    r = customer1.get("/orders/mine")

    assert r.status_code == 200

    codes = [order["code"] for order in r.json()]

    assert codes == [own_order["code"]]


def test_guest_cannot_view_history(clients):
    guest, _, _, _ = clients

    assert guest.get("/orders/mine").status_code == 401


def test_admin_cannot_view_customer_history(clients):
    _, _, _, admin = clients

    assert admin.get("/orders/mine").status_code == 403


# =========================
# Guest order lookup
# =========================

def test_guest_lookup_success(clients):
    guest, _, _, _ = clients

    order = place_order(guest)

    r = guest.post(
        "/orders/lookup",
        json={
            "order_code": order["code"],
            "phone": ORDER["customer_phone"],
        },
    )

    assert r.status_code == 200
    assert r.json()["code"] == order["code"]


def test_guest_lookup_wrong_phone(clients):
    guest, _, _, _ = clients

    order = place_order(guest)

    r = guest.post(
        "/orders/lookup",
        json={
            "order_code": order["code"],
            "phone": "0000000000",
        },
    )

    assert r.status_code == 404


def test_guest_lookup_hides_personal_data(clients):
    guest, _, _, _ = clients

    order = place_order(guest)

    r = guest.post(
        "/orders/lookup",
        json={
            "order_code": order["code"],
            "phone": ORDER["customer_phone"],
        },
    )

    assert r.status_code == 200

    data = r.json()

    for field in [
        "customer_name",
        "customer_email",
        "customer_phone",
        "customer_address",
        "user_id",
    ]:
        assert field not in data


def test_guest_cannot_lookup_customer_order(clients):
    guest, customer, _, _ = clients

    order = place_order(customer)

    r = guest.post(
        "/orders/lookup",
        json={
            "order_code": order["code"],
            "phone": ORDER["customer_phone"],
        },
    )

    assert r.status_code == 404


# =========================
# Role changes
# =========================

def test_old_token_cannot_keep_admin_role(clients):
    _, _, _, admin = clients

    user = admin.get("/auth/me").json()

    with db.engine.begin() as conn:
        conn.execute(
            update(db.users)
            .where(db.users.c.id == user["id"])
            .values(role="customer")
        )

    r = admin.delete("/products/test-product")

    assert r.status_code == 403
