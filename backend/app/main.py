from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from sqlalchemy import select

from backend.app.db import engine, metadata, products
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


app.mount("/images", StaticFiles(directory=SEED_DIR / "images"), name="images")
