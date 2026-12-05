from fastapi import HTTPException
from sqlalchemy import select, update

from backend.app.db import order_items, products

FREE_SHIPPING_FROM = 500_000
SHIPPING_FEE = 30_000
LOW_STOCK = 3

def shipping_fee(subtotal: int) -> int:
    return 0 if subtotal >= FREE_SHIPPING_FROM else SHIPPING_FEE

def take_stock(conn, product_id: str, quantity: int):
    """Lower stock in one conditional UPDATE and return the product's (name, price), or raise 409.

    The WHERE stock >= quantity check and the decrement happen in the same statement, so two
    buyers can never both take the last unit: SQLite lets only one writer in at a time.
    """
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

def return_stock(conn, order_id: int):
    """Put every line of an order back in stock. Call only inside the transaction that cancels it."""
    lines = conn.execute(
        select(order_items.c.product_id, order_items.c.quantity).where(order_items.c.order_id == order_id)
    ).all()
    for line in lines:
        conn.execute(
            update(products).where(products.c.id == line.product_id).values(stock=products.c.stock + line.quantity)
        )
