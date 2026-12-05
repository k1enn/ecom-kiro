import pytest

CUSTOMER = {"name": "An", "phone": "0901234567", "email": "an@example.com", "address": "1 Le Loi"}


def order(client, *items, customer=CUSTOMER):
    lines = [{"product_id": pid, "quantity": q} for pid, q in items]
    return client.post("/api/orders", json={"customer": customer, "items": lines})


def stock(client):
    return {p["id"]: p["stock"] for p in client.get("/api/products").json()}


def test_good_order_lowers_stock_and_starts_new(client):
    before = stock(client)
    r = order(client, ("d01", 2))
    assert r.status_code == 201
    body = r.json()
    assert body["status"] == "New" and body["order_code"].startswith("TO-")
    assert stock(client)["d01"] == before["d01"] - 2
    assert client.get(f"/api/orders/{body['order_code']}").json() == body


@pytest.mark.parametrize(
    "items, customer, code",
    [
        ([("d03", 1)], CUSTOMER, 409),  # sold out
        ([("d04", 4)], CUSTOMER, 409),  # 3 in stock
        ([("nope", 1)], CUSTOMER, 409),
        ([("d01", 1)], {**CUSTOMER, "address": "   "}, 422),
        ([("d01", 0)], CUSTOMER, 422),
        ([], CUSTOMER, 422),
        ([("d01", 1), ("d04", 4)], CUSTOMER, 409),  # good line then bad line rolls back
        ([("d04", 2), ("d04", 2)], CUSTOMER, 409),  # same product twice adds up past stock
    ],
)
def test_failed_order_changes_nothing(client, items, customer, code):
    before = stock(client)
    r = order(client, *items, customer=customer)
    assert r.status_code == code
    if code == 409:
        assert isinstance(r.json()["detail"], str)
    assert client.get("/api/orders").json() == []
    assert stock(client) == before


@pytest.mark.parametrize("qty, fee", [(1, 30_000), (2, 30_000), (3, 0)])
def test_shipping_and_total(client, qty, fee):
    r = order(client, ("d09", qty)).json()  # 190000 each
    assert (r["subtotal"], r["shipping_fee"], r["total"]) == (190_000 * qty, fee, 190_000 * qty + fee)


def test_client_price_is_ignored(client):
    items = [{"product_id": "d09", "quantity": 1, "unit_price": 1}]
    r = client.post("/api/orders", json={"customer": CUSTOMER, "items": items, "total": 1}).json()
    assert r["items"][0]["unit_price"] == 190_000 and r["total"] == 220_000


def test_orders_list_newest_first(client):
    codes = [order(client, ("d09", 1)).json()["order_code"] for _ in range(3)]
    assert [o["order_code"] for o in client.get("/api/orders").json()] == codes[::-1]
