from concurrent.futures import ThreadPoolExecutor

import pytest
from fastapi import HTTPException
from sqlalchemy import select

from backend.app.db import engine, metadata, orders, products
from backend.app.rules import take_stock
from backend.seed import insert_products, reset

@pytest.fixture
def seeded():
    metadata.create_all(engine)
    with engine.begin() as conn:
        insert_products(conn)

def stock_of(product_id):
    with engine.connect() as conn:
        return conn.execute(select(products.c.stock).where(products.c.id == product_id)).scalar_one()

def try_buy(product_id):
    try:
        with engine.begin() as conn:
            take_stock(conn, product_id, 1)
        return True
    except HTTPException:
        return False

def test_concurrent_buyers_never_oversell(seeded):
    start = stock_of("d04")  # 3 in the seed
    with ThreadPoolExecutor(max_workers=8) as pool:
        results = list(pool.map(try_buy, ["d04"] * 8))
    assert sum(results) == start and stock_of("d04") == 0

def test_take_stock_errors(seeded):
    with engine.begin() as conn, pytest.raises(HTTPException) as err:
        take_stock(conn, "d03", 1)
    assert err.value.status_code == 409 and "sold out" in err.value.detail

def test_reset_clears_orders_and_restores_products(client):
    client.post("/api/products", json={"name": "Extra", "category": "phu-kien", "grade": "A", "price": 1, "stock": 1})
    client.post(
        "/api/orders",
        json={
            "customer": {"name": "An", "phone": "0901234567", "email": "an@example.com", "address": "x"},
            "items": [{"product_id": "d01", "quantity": 1}],
        },
    )
    reset()
    reset()  # safe to repeat
    with engine.connect() as conn:
        assert conn.execute(select(orders)).all() == []
    assert len(client.get("/api/products").json()) == 10
    assert stock_of("d01") == 4
