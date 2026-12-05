import secrets
from typing import Literal

from fastapi import APIRouter, HTTPException
from sqlalchemy import delete, exists, insert, select, update

from backend.app.db import engine, order_items, products
from backend.app.models import ProductIn, list_images

router = APIRouter(prefix="/api")

SORTS = {
    "price_asc": products.c.price.asc(),
    "price_desc": products.c.price.desc(),
    # Accessories have no battery; they always go last whichever way the list is sorted.
    "battery_asc": products.c.battery.asc().nulls_last(),
    "battery_desc": products.c.battery.desc().nulls_last(),
}

@router.get("/products")
def list_products(
    q: str = "",
    category: str | None = None,
    grade: str | None = None,
    sort: Literal["price_asc", "price_desc", "battery_asc", "battery_desc"] | None = None,
):
    query = select(products)
    if category:
        query = query.where(products.c.category == category)
    if grade:
        query = query.where(products.c.grade == grade)
    query = query.order_by(*([SORTS[sort]] if sort else []), products.c.id)
    with engine.connect() as conn:
        rows = [row._asdict() for row in conn.execute(query)]
    # SQLite lower() only folds ASCII, so match names in Python to handle Vietnamese letters too.
    needle = q.strip().casefold()
    return [r for r in rows if needle in r["name"].casefold()]

@router.get("/products/{product_id}")
def read_product(product_id: str):
    with engine.connect() as conn:
        row = conn.execute(select(products).where(products.c.id == product_id)).first()
    if row is None:
        raise HTTPException(404, "Product not found")
    return row._asdict()

@router.post("/products", status_code=201)
def create_product(body: ProductIn):
    product = {"id": secrets.token_hex(4), **body.model_dump()}
    with engine.begin() as conn:
        conn.execute(insert(products).values(product))
    return product

@router.put("/products/{product_id}")
def update_product(product_id: str, body: ProductIn):
    with engine.begin() as conn:
        result = conn.execute(update(products).where(products.c.id == product_id).values(body.model_dump()))
    if result.rowcount != 1:
        raise HTTPException(404, "Product not found")
    return {"id": product_id, **body.model_dump()}

@router.delete("/products/{product_id}", status_code=204)
def delete_product(product_id: str):
    """Delete a product that was never ordered. Ordered products stay, so order history keeps its link."""
    with engine.begin() as conn:
        if conn.execute(select(exists().where(order_items.c.product_id == product_id))).scalar():
            raise HTTPException(409, "This product is in an order and can't be deleted. Set its stock to 0 instead.")
        if conn.execute(delete(products).where(products.c.id == product_id)).rowcount != 1:
            raise HTTPException(404, "Product not found")

@router.get("/images")
def images():
    return list_images()
