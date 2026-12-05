"""Seed script: reset database to sample data from seed/seed-products.json."""
import json
import sys
from pathlib import Path

# Allow running as `uv run python backend/seed.py` from repo root
sys.path.insert(0, str(Path(__file__).parent.parent))

from backend.app.db import engine, metadata, products, orders, order_items, create_tables
from sqlalchemy import delete, insert


def run_seed():
    seed_file = Path(__file__).parent.parent / "seed" / "seed-products.json"
    data = json.loads(seed_file.read_text(encoding="utf-8"))

    create_tables()

    with engine.begin() as conn:
        # Clear existing data
        conn.execute(delete(order_items))
        conn.execute(delete(orders))
        conn.execute(delete(products))

        # Insert products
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

    print(f"Seeded {len(data['products'])} products. Orders cleared.")


if __name__ == "__main__":
    run_seed()
