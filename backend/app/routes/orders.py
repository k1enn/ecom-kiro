import secrets
import string
from datetime import UTC

from fastapi import APIRouter, HTTPException
from sqlalchemy import func, insert, select, update

from backend.app.db import engine, order_items, orders, products
from backend.app.models import OrderIn, Phone, StatusIn
from backend.app.rules import LOW_STOCK, return_stock, shipping_fee, take_stock

router = APIRouter(prefix="/api")

def new_order_code() -> str:
    return "TO-" + "".join(secrets.choice(string.ascii_uppercase + string.digits) for _ in range(8))

def order_out(conn, order):
    items = [
        row._asdict()
        for row in conn.execute(
            select(order_items.c.product_id, order_items.c.product_name, order_items.c.quantity, order_items.c.unit_price)
            .where(order_items.c.order_id == order.id)
            .order_by(order_items.c.id)
        )
    ]
    out = order._asdict()
    del out["id"]
    return {
        **out,
        "items": items,
        "subtotal": sum(i["quantity"] * i["unit_price"] for i in items),
        # SQLite CURRENT_TIMESTAMP is UTC but comes back naive.
        "created_at": order.created_at.replace(tzinfo=UTC).isoformat(),
    }

def find_order(conn, order_code: str):
    order = conn.execute(select(orders).where(orders.c.order_code == order_code)).first()
    if order is None:
        raise HTTPException(404, "Order not found")
    return order

@router.post("/orders", status_code=201)
def create_order(body: OrderIn):
    # The same product on two lines is merged, so the stock check sees the real total.
    quantities: dict[str, int] = {}
    for line in body.items:
        quantities[line.product_id] = quantities.get(line.product_id, 0) + line.quantity
    # One transaction: any 409 below rolls back the stock already taken and the order rows.
    with engine.begin() as conn:
        lines = []
        for product_id, quantity in quantities.items():
            name, price = take_stock(conn, product_id, quantity)
            lines.append({"product_id": product_id, "product_name": name, "quantity": quantity, "unit_price": price})
        subtotal = sum(line["quantity"] * line["unit_price"] for line in lines)
        fee = shipping_fee(subtotal)
        c = body.customer
        order_id = conn.execute(
            insert(orders).values(
                order_code=new_order_code(),
                customer_name=c.name,
                phone=c.phone,
                email=c.email,
                address=c.address,
                shipping_fee=fee,
                total=subtotal + fee,
                status="New",
            )
        ).inserted_primary_key[0]
        conn.execute(insert(order_items), [{"order_id": order_id, **line} for line in lines])
        return order_out(conn, conn.execute(select(orders).where(orders.c.id == order_id)).one())

@router.get("/orders")
def list_orders():
    with engine.connect() as conn:
        rows = conn.execute(select(orders).order_by(orders.c.created_at.desc(), orders.c.id.desc())).all()
        return [order_out(conn, o) for o in rows]

# Declared before /orders/{order_code} so "lookup" is not read as an order code.
@router.get("/orders/lookup")
def lookup_orders(phone: Phone):
    with engine.connect() as conn:
        rows = conn.execute(select(orders).where(orders.c.phone == phone).order_by(orders.c.id.desc())).all()
        return [order_out(conn, o) for o in rows]

@router.get("/orders/{order_code}")
def read_order(order_code: str):
    with engine.connect() as conn:
        return order_out(conn, find_order(conn, order_code))

@router.patch("/orders/{order_code}/status")
def change_status(order_code: str, body: StatusIn):
    """Cancelled is final. Cancelling puts the items back in stock exactly once."""
    with engine.begin() as conn:
        order = find_order(conn, order_code)
        if order.status != body.status:
            if order.status == "Cancelled":
                raise HTTPException(409, "A cancelled order can't be reopened.")
            # The status guard makes a second, concurrent cancel update 0 rows and skip the restock.
            moved = conn.execute(
                update(orders)
                .where(orders.c.id == order.id, orders.c.status == order.status)
                .values(status=body.status)
            ).rowcount
            if moved == 1 and body.status == "Cancelled":
                return_stock(conn, order.id)
        return order_out(conn, find_order(conn, order_code))

@router.get("/overview")
def overview():
    """Revenue counts every order that is not cancelled, shipping included. order_count counts all orders."""
    with engine.connect() as conn:
        revenue = conn.execute(
            select(func.coalesce(func.sum(orders.c.total), 0)).where(orders.c.status != "Cancelled")
        ).scalar_one()
        order_count = conn.execute(select(func.count()).select_from(orders)).scalar_one()
        low = conn.execute(
            select(products.c.id, products.c.name, products.c.stock)
            .where(products.c.stock <= LOW_STOCK)
            .order_by(products.c.stock, products.c.id)
        ).all()
    return {"revenue": revenue, "order_count": order_count, "low_stock": [r._asdict() for r in low]}
