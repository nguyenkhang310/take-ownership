"""FastAPI app: wires the routers and serves the device photos."""

from pathlib import Path

from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parents[2]
# GEMINI_API_KEY and friends; values already in the environment win.
load_dotenv(ROOT / ".env", override=False)

from contextlib import asynccontextmanager  # noqa: E402

from fastapi import FastAPI, HTTPException  # noqa: E402
from fastapi.staticfiles import StaticFiles  # noqa: E402

from backend.app import chat_store  # noqa: E402
from backend.app.db import init_db  # noqa: E402
from backend.app.routes import admin, chat, meta, orders, products  # noqa: E402

IMAGES_DIR = ROOT / "seed" / "images"


@asynccontextmanager
async def lifespan(_app: FastAPI):
    # A fresh clone works without `npm run seed`: create tables, seed an empty catalog.
    init_db()
    chat_store.ensure_tables(chat_store.engine())
    yield


app = FastAPI(title="Take Ownership", lifespan=lifespan)


@app.get("/api/health")
def health() -> dict:
    return {"ok": True}


app.include_router(meta.router, prefix="/api")
app.include_router(products.router, prefix="/api")
app.include_router(orders.router, prefix="/api")
app.include_router(admin.router, prefix="/api")
app.include_router(chat.router, prefix="/api")

app.mount("/images", StaticFiles(directory=IMAGES_DIR), name="images")


@app.get("/api/{path:path}", include_in_schema=False)
def unknown_api(path: str):
    raise HTTPException(status_code=404, detail="Không tìm thấy API")


# Vercel promotes this build and the image mount to the CDN. React Router's
# navigation URLs fall back to index.html while /api routes keep their priority.
app.frontend("/", directory=ROOT / "frontend" / "dist", fallback="index.html", check_dir=False)
