
import pytest

from fastapi.testclient import TestClient
from sqlalchemy import insert, select

from backend.app.main import app
from backend.app import db
from backend.app.auth import hash_password, verify_password


ORIGIN = "http://localhost:5173"

CUSTOMER = {
    "name": "Test Customer",
    "email": "customer@example.com",
    "password": "CustomerTest123!",
}

ADMIN = {
    "name": "Test Admin",
    "email": "admin@example.com",
    "password": "AdminTest123!",
}


@pytest.fixture
def client():
    db.metadata.drop_all(db.engine)
    db.create_tables()

    with db.engine.begin() as conn:
        conn.execute(
            insert(db.users).values(
                name=ADMIN["name"],
                email=ADMIN["email"],
                password_hash=hash_password(
                    ADMIN["password"]
                ),
                role="admin",
            )
        )

    with TestClient(
        app,
        headers={"Origin": ORIGIN}
    ) as c:
        yield c


def credentials(account):
    return {
        "email": account["email"],
        "password": account["password"],
    }


# =========================
# Registration
# =========================

def test_register_success(client):
    r = client.post("/auth/register", json=CUSTOMER)

    assert r.status_code == 201
    assert r.json()["role"] == "customer"
    assert r.json()["email"] == CUSTOMER["email"]
    assert "password_hash" not in r.json()


def test_register_duplicate_email(client):
    client.post("/auth/register", json=CUSTOMER)

    r = client.post("/auth/register", json=CUSTOMER)

    assert r.status_code == 409


def test_register_invalid_email(client):
    data = {**CUSTOMER, "email": "invalid-email"}

    r = client.post("/auth/register", json=data)

    assert r.status_code == 422


def test_register_short_password(client):
    data = {**CUSTOMER, "password": "123"}

    r = client.post("/auth/register", json=data)

    assert r.status_code == 422


def test_register_cannot_become_admin(client):
    data = {**CUSTOMER, "role": "admin"}

    r = client.post("/auth/register", json=data)

    assert r.status_code == 201
    assert r.json()["role"] == "customer"


def test_password_is_hashed(client):
    client.post("/auth/register", json=CUSTOMER)

    with db.engine.connect() as conn:
        hashed = conn.execute(
            select(db.users.c.password_hash).where(
                db.users.c.email == CUSTOMER["email"]
            )
        ).scalar_one()

    assert hashed != CUSTOMER["password"]
    assert verify_password(
        CUSTOMER["password"], hashed
    )


# =========================
# Login
# =========================

def test_customer_login_success(client):
    client.post("/auth/register", json=CUSTOMER)
    client.post("/auth/logout")

    r = client.post(
        "/auth/login",
        json=credentials(CUSTOMER),
    )

    assert r.status_code == 200
    assert r.json()["role"] == "customer"
    assert "auth_token" in client.cookies


def test_login_wrong_password(client):
    client.post("/auth/register", json=CUSTOMER)

    r = client.post("/auth/login", json={
        "email": CUSTOMER["email"],
        "password": "wrong-password",
    })

    assert r.status_code == 401


def test_admin_login_success(client):
    r = client.post(
        "/auth/admin/login",
        json=credentials(ADMIN),
    )

    assert r.status_code == 200
    assert r.json()["role"] == "admin"


def test_customer_cannot_login_as_admin(client):
    client.post("/auth/register", json=CUSTOMER)

    r = client.post(
        "/auth/admin/login",
        json=credentials(CUSTOMER),
    )

    assert r.status_code == 403


def test_admin_cannot_use_customer_login(client):
    r = client.post(
        "/auth/login",
        json=credentials(ADMIN),
    )

    assert r.status_code == 403


# =========================
# Session
# =========================

def test_me_authenticated(client):
    client.post("/auth/register", json=CUSTOMER)

    r = client.get("/auth/me")

    assert r.status_code == 200
    assert r.json()["email"] == CUSTOMER["email"]


def test_me_unauthenticated(client):
    r = client.get("/auth/me")

    assert r.status_code == 401


def test_logout(client):
    client.post("/auth/register", json=CUSTOMER)

    r = client.post("/auth/logout")

    assert r.status_code == 200
    assert client.get("/auth/me").status_code == 401


def test_cookie_security(client):
    r = client.post("/auth/register", json=CUSTOMER)

    cookie = r.headers["set-cookie"].lower()

    assert "httponly" in cookie
    assert "samesite=lax" in cookie


def test_invalid_token(client):
    client.cookies.set("auth_token", "invalid-token")

    r = client.get("/auth/me")

    assert r.status_code == 401


# =========================
# CSRF Protection
# =========================

def test_csrf_untrusted_origin(client):
    r = client.post(
        "/auth/register",
        json=CUSTOMER,
        headers={"Origin": "https://evil.example.com"},
    )

    assert r.status_code == 403


def test_csrf_missing_origin(client):
    client.headers.pop("Origin", None)

    r = client.post("/auth/register", json=CUSTOMER)

    assert r.status_code == 403


def test_csrf_trusted_origin(client):
    r = client.post(
        "/auth/register",
        json=CUSTOMER,
        headers={"Origin": ORIGIN},
    )

    assert r.status_code == 201
