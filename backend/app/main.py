"""FastAPI app: wires the routers and serves the device photos."""

from pathlib import Path

from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parents[2]
# GEMINI_API_KEY and friends; values already in the environment win.
load_dotenv(ROOT / ".env", override=False)

from fastapi import FastAPI  # noqa: E402
from fastapi.staticfiles import StaticFiles  # noqa: E402

from backend.app.routes import admin, chat, meta, orders, products  # noqa: E402

IMAGES_DIR = ROOT / "seed" / "images"

app = FastAPI(title="Take Ownership")


@app.get("/api/health")
def health() -> dict:
    return {"ok": True}


app.include_router(meta.router, prefix="/api")
app.include_router(products.router, prefix="/api")
app.include_router(orders.router, prefix="/api")
app.include_router(admin.router, prefix="/api")
app.include_router(chat.router, prefix="/api")

app.mount("/images", StaticFiles(directory=IMAGES_DIR), name="images")
