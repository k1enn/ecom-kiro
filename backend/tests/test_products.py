import pytest

LAPTOP = {
    "name": "Test Laptop",
    "category": "laptop",
    "grade": "B",
    "battery": 80,
    "price": 5_000_000,
    "stock": 2,
    "description": "",
    "image": "images/pixel-6.jpg",
}


@pytest.mark.parametrize(
    "change",
    [
        {"category": "phu-kien"},  # accessory with a battery
        {"battery": None},  # laptop without one
        {"battery": 101},
        {"name": "  "},
        {"price": -1},
        {"grade": "D"},
        {"image": "images/nope.jpg"},
    ],
)
def test_bad_product_is_rejected(client, change):
    assert client.post("/api/products", json={**LAPTOP, **change}).status_code == 422


def test_create_then_update(client):
    created = client.post("/api/products", json=LAPTOP).json()
    assert created in client.get("/api/products").json()
    accessory = {**LAPTOP, "category": "phu-kien", "battery": None, "image": None}
    r = client.put(f"/api/products/{created['id']}", json=accessory)
    assert r.status_code == 200
    assert client.get(f"/api/products/{created['id']}").json() == {"id": created["id"], **accessory}
    assert client.put("/api/products/nope", json=LAPTOP).status_code == 404


def test_images_list_the_seed_photos(client):
    imgs = client.get("/api/images").json()
    assert "images/pixel-6.jpg" in imgs and imgs == sorted(imgs)
