import json

from sqlalchemy import delete, insert

from backend.app.db import SEED_DIR, engine, metadata, order_items, orders, products
from backend.app.models import ProductIn

def load_seed_products() -> list[dict]:
    """Read the seed file and validate every row with the same rules as the admin form."""
    rows = json.loads((SEED_DIR / "seed-products.json").read_text(encoding="utf-8"))["products"]
    return [{"id": row["id"], **ProductIn.model_validate(row).model_dump()} for row in rows]

def insert_products(conn):
    conn.execute(insert(products), load_seed_products())

def reset():
    """Delete every order and put the products back exactly as in the seed file."""
    metadata.create_all(engine)
    with engine.begin() as conn:
        for table in (order_items, orders, products):
            conn.execute(delete(table))
        insert_products(conn)

if __name__ == "__main__":
    reset()
