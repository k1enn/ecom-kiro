import os
from pathlib import Path

from sqlalchemy import (
    CheckConstraint,
    Column,
    DateTime,
    ForeignKey,
    Integer,
    MetaData,
    Table,
    Text,
    column,
    create_engine,
    event,
    func,
    or_,
)

DB_PATH = os.environ.get("SHOP_DB", str(Path(__file__).parents[1] / "shop.db"))
engine = create_engine(f"sqlite:///{DB_PATH}")


@event.listens_for(engine, "connect")
def _enable_foreign_keys(dbapi_connection, _record):
    dbapi_connection.execute("PRAGMA foreign_keys=ON")


metadata = MetaData()

products = Table(
    "products",
    metadata,
    Column("id", Text, primary_key=True),
    Column("name", Text, nullable=False),
    Column("category", Text, nullable=False),
    Column("grade", Text, nullable=False),
    Column("battery", Integer),
    Column("price", Integer, nullable=False),
    Column("stock", Integer, nullable=False),
    Column("description", Text, nullable=False),
    Column("image", Text),
    CheckConstraint(column("price") >= 0),
    CheckConstraint(column("stock") >= 0),
    CheckConstraint(or_(column("battery").is_(None), column("battery").between(0, 100))),
)

orders = Table(
    "orders",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("order_code", Text, nullable=False, unique=True),
    Column("customer_name", Text, nullable=False),
    Column("phone", Text, nullable=False),
    Column("email", Text, nullable=False),
    Column("address", Text, nullable=False),
    Column("shipping_fee", Integer, nullable=False),
    Column("total", Integer, nullable=False),
    Column("status", Text, nullable=False, default="New"),
    Column("created_at", DateTime, nullable=False, server_default=func.current_timestamp()),
)

order_items = Table(
    "order_items",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("order_id", Integer, ForeignKey("orders.id"), nullable=False),
    Column("product_id", Text, ForeignKey("products.id"), nullable=False),
    Column("product_name", Text, nullable=False),
    Column("quantity", Integer, nullable=False),
    Column("unit_price", Integer, nullable=False),
    CheckConstraint(column("quantity") > 0),
    CheckConstraint(column("unit_price") >= 0),
)
