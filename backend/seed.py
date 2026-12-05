import json
from pathlib import Path

from sqlalchemy import delete, insert

from backend.app.db import engine, metadata, order_items, orders, products

SEED_DIR = Path(__file__).parents[1] / "seed"


def insert_products(conn):
    rows = json.loads((SEED_DIR / "seed-products.json").read_text(encoding="utf-8"))["products"]
    conn.execute(insert(products), rows)


def reset():
    metadata.create_all(engine)
    with engine.begin() as conn:
        for table in (order_items, orders, products):
            conn.execute(delete(table))
        insert_products(conn)


if __name__ == "__main__":
    reset()
