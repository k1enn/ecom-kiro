import os
import tempfile
from pathlib import Path

import pytest

# db.py reads SHOP_DB at import, so point it at a temp file before anything imports the app.
os.environ["SHOP_DB"] = str(Path(tempfile.mkdtemp()) / "test.db")

from fastapi.testclient import TestClient  # noqa: E402

from backend.app.db import engine, metadata  # noqa: E402
from backend.app.main import app  # noqa: E402


@pytest.fixture(autouse=True)
def fresh_db():
    metadata.drop_all(engine)


@pytest.fixture
def client():
    with TestClient(app) as c:
        yield c
