"""Database setup using SQLAlchemy Core with SQLite."""
import os
from sqlalchemy import (
    create_engine, MetaData, Table, Column,
    Integer, String, Text, DateTime, ForeignKey, func, text,
)

metadata = MetaData()

users = Table(
    "users", metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("email", String, unique=True, nullable=False),
    Column("name", String, nullable=False),
    Column("password_hash", String, nullable=False),
    Column("role", String, nullable=False, default="customer"),
    Column("created_at", DateTime, server_default=func.now()),
)

products = Table(
    "products", metadata,
    Column("id", String, primary_key=True),
    Column("name", String, nullable=False),
    Column("category", String, nullable=False),
    Column("grade", String, nullable=False),
    Column("battery", Integer, nullable=True),
    Column("price", Integer, nullable=False),
    Column("stock", Integer, nullable=False, default=0),
    Column("description", Text, nullable=False, default=""),
    Column("image", String, nullable=True),
)

orders = Table(
    "orders", metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("code", String, unique=True, nullable=False),
    Column("customer_name", String, nullable=False),
    Column("customer_phone", String, nullable=False),
    Column("customer_email", String, nullable=False),
    Column("customer_address", Text, nullable=False),
    Column("subtotal", Integer, nullable=False),
    Column("shipping_fee", Integer, nullable=False),
    Column("total", Integer, nullable=False),
    Column("status", String, nullable=False, default="New"),
    Column("created_at", DateTime, server_default=func.now()),
    Column("user_id", Integer, ForeignKey("users.id"), nullable=True),
)

order_items = Table(
    "order_items", metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("order_id", Integer, ForeignKey("orders.id"), nullable=False),
    Column("product_id", String, ForeignKey("products.id"), nullable=False),
    Column("product_name", String, nullable=False),
    Column("quantity", Integer, nullable=False),
    Column("unit_price", Integer, nullable=False),
)


def _make_engine():
    db_url = os.environ.get("DATABASE_URL", "sqlite:///./data.db")
    return create_engine(db_url, connect_args={"check_same_thread": False})


# Single module-level engine; tests call init_engine() to swap it out
engine = _make_engine()


def init_engine(url: str | None = None):
    """(Re)initialise the module-level engine.  Call this in test fixtures."""
    global engine
    if url:
        os.environ["DATABASE_URL"] = url
    engine = _make_engine()
    return engine


def create_tables():
    metadata.create_all(engine)
    # Safe migration: add user_id to orders if missing (idempotent)
    with engine.connect() as conn:
        cols = [row[1] for row in conn.execute(text("PRAGMA table_info(orders)")).fetchall()]
        if "user_id" not in cols:
            conn.execute(text("ALTER TABLE orders ADD COLUMN user_id INTEGER REFERENCES users(id)"))
            conn.commit()
