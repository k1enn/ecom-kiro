import json
import os
import tempfile
from pathlib import Path

# db.py reads SHOP_DB at import, so point it at a temp file before importing the app.
os.environ["SHOP_DB"] = str(Path(tempfile.mkdtemp()) / "test.db")

from fastapi.testclient import TestClient  # noqa: E402

from backend.app.main import app  # noqa: E402
from backend.app.db import SEED_DIR  # noqa: E402

FIELDS = ("id", "name", "category", "grade", "battery", "price", "stock")


def test_fresh_database_holds_the_seed_products():
    seed = json.loads((SEED_DIR / "seed-products.json").read_text(encoding="utf-8"))["products"]
    with TestClient(app) as client:
        got = client.get("/api/products").json()
    pick = lambda rows: sorted(({k: r[k] for k in FIELDS} for r in rows), key=lambda r: r["id"])
    assert len(got) == 10
    assert pick(got) == pick(seed)
