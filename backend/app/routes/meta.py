"""Catalog metadata and the list of available product photos."""

from fastapi import APIRouter

from backend.app.db import SEED_DIR, load_seed
from backend.app.routes.orders import ORDER_STATUSES
from backend.app.rules import FREE_SHIPPING_FROM, SHIPPING_FEE

router = APIRouter()
IMAGES_DIR = SEED_DIR / "images"
IMAGE_SUFFIXES = {".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"}


@router.get("/meta")
def get_meta() -> dict:
    seed = load_seed()
    return {
        "categories": seed["categories"],
        "grades": seed["grades"],
        "statuses": ORDER_STATUSES,
        "shipping": {"fee": SHIPPING_FEE, "free_from": FREE_SHIPPING_FROM},
    }


@router.get("/images")
def list_images() -> list[str]:
    return sorted(
        f"/images/{path.name}"
        for path in IMAGES_DIR.iterdir()
        if path.suffix.lower() in IMAGE_SUFFIXES and not path.is_symlink() and path.is_file()
    )
