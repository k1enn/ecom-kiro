import secrets
import string
from contextlib import asynccontextmanager
from datetime import UTC

from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from sqlalchemy import insert, select, update

from backend.app.db import engine, metadata, order_items, orders, products
from backend.app.models import OrderIn, ProductIn, list_images
from backend.app.rules import shipping_fee, take_stock
from backend.seed import SEED_DIR, insert_products


@asynccontextmanager
async def lifespan(_app: FastAPI):
    metadata.create_all(engine)
    with engine.begin() as conn:
        if conn.execute(select(products.c.id).limit(1)).first() is None:
            insert_products(conn)
    yield


app = FastAPI(lifespan=lifespan)


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.get("/api/products")
def list_products():
    with engine.connect() as conn:
        return [row._asdict() for row in conn.execute(select(products).order_by(products.c.id))]


@app.get("/api/products/{product_id}")
def read_product(product_id: str):
    with engine.connect() as conn:
        row = conn.execute(select(products).where(products.c.id == product_id)).first()
    if row is None:
        raise HTTPException(404, "Product not found")
    return row._asdict()


@app.post("/api/products", status_code=201)
def create_product(body: ProductIn):
    product = {"id": secrets.token_hex(4), **body.model_dump()}
    with engine.begin() as conn:
        conn.execute(insert(products).values(product))
    return product


@app.put("/api/products/{product_id}")
def update_product(product_id: str, body: ProductIn):
    with engine.begin() as conn:
        result = conn.execute(update(products).where(products.c.id == product_id).values(body.model_dump()))
    if result.rowcount != 1:
        raise HTTPException(404, "Product not found")
    return {"id": product_id, **body.model_dump()}


@app.get("/api/images")
def images():
    return list_images()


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


@app.post("/api/orders", status_code=201)
def create_order(body: OrderIn):
    quantities = {}
    for line in body.items:
        quantities[line.product_id] = quantities.get(line.product_id, 0) + line.quantity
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
                order_code="TO-" + "".join(secrets.choice(string.ascii_uppercase) for _ in range(8)),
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


@app.get("/api/orders")
def list_orders():
    with engine.connect() as conn:
        return [order_out(conn, o) for o in conn.execute(select(orders).order_by(orders.c.id.desc())).all()]


@app.get("/api/orders/{order_code}")
def read_order(order_code: str):
    with engine.connect() as conn:
        order = conn.execute(select(orders).where(orders.c.order_code == order_code)).first()
        if order is None:
            raise HTTPException(404, "Order not found")
        return order_out(conn, order)


app.mount("/images", StaticFiles(directory=SEED_DIR / "images"), name="images")
