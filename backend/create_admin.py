
"""Create an administrator account securely."""

from getpass import getpass

from sqlalchemy import select, insert
from sqlalchemy.exc import IntegrityError
from email_validator import validate_email, EmailNotValidError

from backend.app import db
from backend.app.auth import hash_password


def create_admin():
    print("=== CREATE ADMIN ACCOUNT ===")

    name = input("Admin name: ").strip()
    email = input("Admin email: ").strip().lower()

    if not name:
        print("Name cannot be empty.")
        return

    try:
        email = validate_email(
            email,
            check_deliverability=False
        ).normalized.lower()

    except EmailNotValidError:
        print("Invalid email address.")
        return

    password = getpass("Password: ")
    confirm = getpass("Confirm password: ")

    if not 12 <= len(password) <= 128:
        print("Password must contain 12-128 characters.")
        return

    if password != confirm:
        print("Passwords do not match.")
        return

    db.create_tables()

    try:
        with db.engine.begin() as conn:
            existing = conn.execute(
                select(db.users.c.id).where(
                    db.users.c.email == email
                )
            ).first()

            if existing:
                print("Email already exists.")
                return

            conn.execute(
                insert(db.users).values(
                    name=name,
                    email=email,
                    password_hash=hash_password(password),
                    role="admin",
                )
            )

    except IntegrityError:
        print("Could not create administrator account.")
        return

    print("Admin account created successfully.")
    print(f"Email: {email}")
    print("Role: admin")


if __name__ == "__main__":
    create_admin()
