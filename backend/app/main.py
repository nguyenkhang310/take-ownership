"""FastAPI app: wires the routers and serves the device photos."""

from pathlib import Path

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

from backend.app.routes import admin, meta, orders, products

IMAGES_DIR = Path(__file__).resolve().parents[2] / "seed" / "images"

app = FastAPI(title="Take Ownership")


@app.get("/api/health")
def health() -> dict:
    return {"ok": True}


app.include_router(meta.router, prefix="/api")
app.include_router(products.router, prefix="/api")
app.include_router(orders.router, prefix="/api")
app.include_router(admin.router, prefix="/api")

app.mount("/images", StaticFiles(directory=IMAGES_DIR), name="images")
