import pytest

from backend.tests.test_orders import CUSTOMER, order, stock

def set_status(client, code, status):
    return client.patch(f"/api/orders/{code}/status", json={"status": status})

def test_cancel_returns_stock_exactly_once(client):
    before = stock(client)["d01"]
    code = order(client, ("d01", 2)).json()["order_code"]
    assert set_status(client, code, "Cancelled").json()["status"] == "Cancelled"
    assert stock(client)["d01"] == before
    assert set_status(client, code, "Cancelled").status_code == 200  # repeat is a no-op
    assert stock(client)["d01"] == before
    assert set_status(client, code, "New").status_code == 409  # cancelled is final

def test_other_status_changes_keep_stock(client):
    code = order(client, ("d01", 1)).json()["order_code"]
    after_order = stock(client)["d01"]
    for status in ("Shipping", "Completed"):
        assert set_status(client, code, status).json()["status"] == status
    assert stock(client)["d01"] == after_order

def test_bad_status_and_missing_order(client):
    code = order(client, ("d01", 1)).json()["order_code"]
    assert set_status(client, code, "Lost").status_code == 422
    assert set_status(client, "TO-NOPE", "Shipping").status_code == 404

def test_lookup_by_phone(client):
    mine = order(client, ("d09", 1)).json()["order_code"]
    order(client, ("d09", 1), customer={**CUSTOMER, "phone": "0911111111"})
    assert [o["order_code"] for o in client.get("/api/orders/lookup", params={"phone": "0901234567"}).json()] == [mine]
    assert client.get("/api/orders/lookup", params={"phone": "0999999999"}).json() == []
    assert client.get("/api/orders/lookup", params={"phone": "12"}).status_code == 422

def test_overview_skips_cancelled_revenue(client):
    kept = order(client, ("d09", 1)).json()
    gone = order(client, ("d09", 1)).json()
    set_status(client, gone["order_code"], "Cancelled")
    body = client.get("/api/overview").json()
    assert body["revenue"] == kept["total"] and body["order_count"] == 2
    low = {p["id"] for p in body["low_stock"]}
    assert all(p["stock"] <= 3 for p in body["low_stock"]) and "d03" in low

def test_delete_product_only_when_never_ordered(client):
    order(client, ("d01", 1))
    assert client.delete("/api/products/d01").status_code == 409
    assert client.delete("/api/products/d02").status_code == 204
    assert client.get("/api/products/d02").status_code == 404
    assert client.delete("/api/products/d02").status_code == 404

@pytest.mark.parametrize(
    "change",
    [{"phone": "901234567"}, {"phone": "1901234567"}, {"phone": "09012345678"}, {"email": "an@"}, {"email": "an"}],
)
def test_invalid_phone_or_email_creates_no_order(client, change):
    before = stock(client)
    assert order(client, ("d01", 1), customer={**CUSTOMER, **change}).status_code == 422
    assert client.get("/api/orders").json() == [] and stock(client) == before
