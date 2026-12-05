import os
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from sqlalchemy import select

from backend.app.db import SEED_DIR, engine, metadata, products
from backend.app.routes import orders, products as product_routes
from backend.app.spa import mount_spa
from backend.seed import insert_products

@asynccontextmanager
async def lifespan(_app: FastAPI):
    metadata.create_all(engine)
    # Seed only an empty database; a normal start never overwrites the owner's data.
    with engine.begin() as conn:
        if conn.execute(select(products.c.id).limit(1)).first() is None:
            insert_products(conn)
    yield

app = FastAPI(title="Take Ownership API", lifespan=lifespan)

@app.get("/api/health")
def health():
    return {"status": "ok"}

app.include_router(product_routes.router)
app.include_router(orders.router)
# StaticFiles resolves paths inside this folder only and refuses "..", so photos can't leak other files.
app.mount("/images", StaticFiles(directory=SEED_DIR / "images"), name="images")
# In Docker the built frontend is served from here; in dev the folder is absent and Vite serves it.
mount_spa(app, Path(os.environ.get("FRONTEND_DIST", Path(__file__).parents[2] / "frontend" / "dist")))
