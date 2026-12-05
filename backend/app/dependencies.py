
"""FastAPI authentication and authorization dependencies."""

from typing import Optional

from fastapi import Request, HTTPException, status
from sqlalchemy import select

from .auth import decode_token
from . import db


def _get_token(request: Request) -> Optional[str]:
    authorization = request.headers.get("Authorization", "")

    if authorization.lower().startswith("bearer "):
        return authorization[7:].strip()

    return request.cookies.get("auth_token")


def get_current_user_optional(
    request: Request,
) -> Optional[dict]:

    token = _get_token(request)

    if not token:
        return None

    payload = decode_token(token)

    if not payload:
        return None

    try:
        user_id = int(payload["sub"])
    except (KeyError, ValueError, TypeError):
        return None

    with db.engine.connect() as conn:
        row = conn.execute(
            select(
                db.users.c.id,
                db.users.c.email,
                db.users.c.name,
                db.users.c.role,
            ).where(db.users.c.id == user_id)
        ).mappings().first()

    if row is None:
        return None

    return {
        "id": row["id"],
        "sub": str(row["id"]),
        "email": row["email"],
        "name": row["name"],
        "role": row["role"],
    }


def get_current_user(request: Request) -> dict:
    user = get_current_user_optional(request)

    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated",
        )

    return user


def require_admin(request: Request) -> dict:
    user = get_current_user(request)

    if user["role"] != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required",
        )

    return user
