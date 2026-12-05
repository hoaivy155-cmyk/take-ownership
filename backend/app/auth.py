
"""Authentication utilities: password hashing and JWT."""

import os
import secrets
from datetime import datetime, timedelta, timezone
from typing import Optional

import jwt
from pwdlib import PasswordHash
from pwdlib.exceptions import UnknownHashError


# =========================
# JWT Configuration
# =========================

JWT_ALGORITHM = "HS256"

JWT_EXPIRE_HOURS = int(
    os.environ.get("JWT_EXPIRE_HOURS", "24")
)

APP_ENV = os.environ.get("APP_ENV", "development")
JWT_SECRET = os.environ.get("JWT_SECRET", "")

if not JWT_SECRET:
    if APP_ENV == "production":
        raise RuntimeError(
            "JWT_SECRET must be configured in production."
        )

    JWT_SECRET = secrets.token_hex(32)

if len(JWT_SECRET.encode("utf-8")) < 32:
    raise RuntimeError(
        "JWT_SECRET must be at least 32 bytes long."
    )


# =========================
# Password Hashing
# =========================

password_hash = PasswordHash.recommended()


def hash_password(plain: str) -> str:
    return password_hash.hash(plain)


def verify_password(plain: str, hashed: str) -> bool:
    try:
        return password_hash.verify(plain, hashed)
    except (UnknownHashError, ValueError, TypeError):
        return False


# =========================
# JWT
# =========================

def create_access_token(
    user_id: int,
    email: str,
    role: str
) -> str:

    now = datetime.now(timezone.utc)

    expire = now + timedelta(
        hours=JWT_EXPIRE_HOURS
    )

    payload = {
        "sub": str(user_id),
        "email": email,
        "role": role,
        "iat": now,
        "exp": expire,
    }

    return jwt.encode(
        payload,
        JWT_SECRET,
        algorithm=JWT_ALGORITHM
    )


def decode_token(token: str) -> Optional[dict]:
    try:
        return jwt.decode(
            token,
            JWT_SECRET,
            algorithms=[JWT_ALGORITHM],
            options={
                "require": ["sub", "iat", "exp"]
            }
        )

    except jwt.PyJWTError:
        return None
