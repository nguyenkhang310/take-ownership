"""Routes for /admin/overview. Owner: Đức (BE-2). See API_CONTRACT.md."""

import sqlalchemy as sa
from fastapi import APIRouter

from backend.app.routes.orders import _image_url, get_engine, table

router = APIRouter()


def _product_dict(row, t) -> dict:
    return {
        "id": row["id"],
        "name": row["name"],
        "category": row["category"],
        "grade": row["grade"],
        "battery": row["battery"],
        "price": row["price"],
        "stock": row["stock"],
        "description": row["description"],
        "image": _image_url(row["image"]),
    }


@router.get("/admin/overview")
def overview() -> dict:
    t_orders, t_products = table("orders"), table("products")
    with get_engine().connect() as conn:
        revenue = conn.execute(
            sa.select(sa.func.coalesce(sa.func.sum(t_orders.c.total), 0))
            .where(t_orders.c.status != "Cancelled")
        ).scalar()
        order_count = conn.execute(
            sa.select(sa.func.count()).select_from(t_orders)
        ).scalar()
        rows = conn.execute(
            sa.select(t_products)
            .where(t_products.c.stock <= 3)
            .order_by(t_products.c.stock, t_products.c.id)
        ).mappings().fetchall()
        return {
            # PostgreSQL SUM(bigint) returns Decimal; keep the API's integer VND.
            "revenue": int(revenue or 0),
            "order_count": order_count,
            "low_stock": [_product_dict(row, t_products) for row in rows],
        }
