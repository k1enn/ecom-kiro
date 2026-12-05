from fastapi import HTTPException
from sqlalchemy import select, update

from backend.app.db import products

FREE_SHIPPING_FROM = 500_000
SHIPPING_FEE = 30_000


def shipping_fee(subtotal: int) -> int:
    return 0 if subtotal >= FREE_SHIPPING_FROM else SHIPPING_FEE


def take_stock(conn, product_id: str, quantity: int):
    """Lower stock in one conditional UPDATE and return the product's (name, price), or raise 409."""
    row = conn.execute(
        update(products)
        .where(products.c.id == product_id, products.c.stock >= quantity)
        .values(stock=products.c.stock - quantity)
        .returning(products.c.name, products.c.price)
    ).first()
    if row:
        return row
    p = conn.execute(select(products.c.name, products.c.stock).where(products.c.id == product_id)).first()
    if p is None:
        raise HTTPException(409, "This product no longer exists.")
    if p.stock == 0:
        raise HTTPException(409, f"{p.name} is sold out.")
    raise HTTPException(409, f"Only {p.stock} of {p.name} left in stock.")
