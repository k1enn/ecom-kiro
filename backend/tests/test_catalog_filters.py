import pytest

def ids(client, **params):
    r = client.get("/api/products", params=params)
    assert r.status_code == 200
    return [p["id"] for p in r.json()]

def test_search_ignores_case(client):
    assert ids(client, q="MACBOOK") == ids(client, q="macbook") == ["d01"]

def test_filters_combine_with_and(client):
    laptops = ids(client, category="laptop")
    grade_a = ids(client, grade="A")
    both = ids(client, category="laptop", grade="A")
    assert both == [i for i in laptops if i in grade_a] and both

def test_no_match_gives_empty_list(client):
    assert ids(client, q="zzz-not-a-device") == []

def test_sold_out_devices_stay_listed(client):
    assert "d03" in ids(client)

@pytest.mark.parametrize("sort, key, reverse", [("price_asc", "price", False), ("price_desc", "price", True)])
def test_sort_by_price(client, sort, key, reverse):
    rows = client.get("/api/products", params={"sort": sort}).json()
    values = [r[key] for r in rows]
    assert values == sorted(values, reverse=reverse)

@pytest.mark.parametrize("sort, reverse", [("battery_asc", False), ("battery_desc", True)])
def test_sort_by_battery_puts_accessories_last(client, sort, reverse):
    rows = client.get("/api/products", params={"sort": sort}).json()
    with_battery = [r["battery"] for r in rows if r["battery"] is not None]
    assert with_battery == sorted(with_battery, reverse=reverse)
    first_null = next(i for i, r in enumerate(rows) if r["battery"] is None)
    assert all(r["battery"] is None for r in rows[first_null:])

def test_unknown_sort_is_rejected(client):
    assert client.get("/api/products", params={"sort": "name"}).status_code == 422

def test_missing_product_is_404(client):
    assert client.get("/api/products/nope").status_code == 404

def test_photo_is_served_and_traversal_is_not(client):
    r = client.get("/images/pixel-6.jpg")
    assert r.status_code == 200 and r.headers["content-type"] == "image/jpeg"
    assert client.get("/images/../seed-products.json").status_code == 404
    assert client.get("/images/%2e%2e/seed-products.json").status_code == 404
