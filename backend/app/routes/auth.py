
"""Authentication API routes."""

import os

from fastapi import APIRouter, HTTPException, Depends, Response
from sqlalchemy import select, insert
from sqlalchemy.exc import IntegrityError
from pydantic import BaseModel, EmailStr, Field

from .. import db
from ..auth import (
    hash_password,
    verify_password,
    create_access_token,
    JWT_EXPIRE_HOURS,
)
from ..dependencies import get_current_user


router = APIRouter(prefix="/auth", tags=["auth"])

COOKIE_NAME = "auth_token"
COOKIE_MAX_AGE = JWT_EXPIRE_HOURS * 3600

IS_PRODUCTION = (
    os.environ.get("APP_ENV") == "production"
)


# =========================
# Request Models
# =========================

class RegisterRequest(BaseModel):
    email: EmailStr
    name: str = Field(min_length=1, max_length=100)
    password: str = Field(min_length=8, max_length=128)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


# =========================
# Helper Functions
# =========================

def normalize_email(email: str) -> str:
    return email.strip().lower()


def public_user(user: dict) -> dict:
    return {
        "id": user["id"],
        "email": user["email"],
        "name": user["name"],
        "role": user["role"],
    }


def set_auth_cookie(response: Response, token: str):
    response.set_cookie(
        key=COOKIE_NAME,
        value=token,
        httponly=True,
        secure=IS_PRODUCTION,
        samesite="lax",
        max_age=COOKIE_MAX_AGE,
        path="/",
    )


def authenticate(data: LoginRequest) -> dict:
    email = normalize_email(data.email)

    with db.engine.connect() as conn:
        user = conn.execute(
            select(db.users).where(
                db.users.c.email == email
            )
        ).mappings().first()

    if user is None or not verify_password(
        data.password,
        user["password_hash"]
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password",
        )

    return dict(user)


def create_session(user: dict, response: Response):
    token = create_access_token(
        user["id"],
        user["email"],
        user["role"],
    )

    set_auth_cookie(response, token)

    return public_user(user)


# =========================
# Customer Registration
# =========================

@router.post("/register", status_code=201)
def register(data: RegisterRequest, response: Response):
    email = normalize_email(data.email)
    name = data.name.strip()

    if not name:
        raise HTTPException(
            status_code=400,
            detail="Name cannot be empty",
        )

    hashed = hash_password(data.password)

    try:
        with db.engine.begin() as conn:
            result = conn.execute(
                insert(db.users).values(
                    email=email,
                    name=name,
                    password_hash=hashed,
                    role="customer",
                )
            )

            user_id = result.inserted_primary_key[0]

    except IntegrityError:
        raise HTTPException(
            status_code=409,
            detail="Email already registered",
        )

    user = {
        "id": user_id,
        "email": email,
        "name": name,
        "role": "customer",
    }

    return create_session(user, response)


# =========================
# Customer Login
# =========================

@router.post("/login")
def login(data: LoginRequest, response: Response):
    user = authenticate(data)

    if user["role"] != "customer":
        raise HTTPException(
            status_code=403,
            detail="Please use the admin login page",
        )

    return create_session(user, response)


# =========================
# Admin Login
# =========================

@router.post("/admin/login")
def admin_login(data: LoginRequest, response: Response):
    user = authenticate(data)

    if user["role"] != "admin":
        raise HTTPException(
            status_code=403,
            detail="Admin access required",
        )

    return create_session(user, response)


# =========================
# Logout
# =========================

@router.post("/logout")
def logout(response: Response):
    response.delete_cookie(
        key=COOKIE_NAME,
        path="/",
        httponly=True,
        secure=IS_PRODUCTION,
        samesite="lax",
    )

    return {"message": "Logged out"}


# =========================
# Current User
# =========================

@router.get("/me")
def me(user: dict = Depends(get_current_user)):
    return public_user(user)
