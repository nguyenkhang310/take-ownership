"""Routes for /cart/quote and /orders. Owner: Đức (BE-2). See API_CONTRACT.md.

Prices always come from the database. Creating an order checks stock,
inserts the order, its lines and the stock decrease inside ONE
engine.begin() transaction: any failure leaves stock untouched.
"""

from datetime import datetime, timezone

import sqlalchemy as sa
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field, field_validator

from backend.app import db
from backend.app.rules import compute_quote, shipping_fee, stock_error

router = APIRouter()

_engine = None
_metadata = sa.MetaData()

ORDER_STATUSES = ("New", "Shipping", "Completed", "Cancelled")


def get_engine():
    """Thạch's engine when his db.py ships it, else one on the same DB file."""
    global _engine
    if _engine is None:
        _engine = getattr(db, "engine", None)
        if _engine is None:
            _engine = sa.create_engine(f"sqlite:///{db.DB_PATH}")
    return _engine


def table(name: str) -> sa.Table:
    """The table `products` / `orders` / `order_lines`.

    Works with whatever BE-1 ships: a module-level table object, or a
    plain SQL schema we reflect from the engine.
    """
    obj = getattr(db, name, None)
    if obj is not None:
        return obj
    if name not in _metadata.tables:
        _metadata.reflect(bind=get_engine(), only=[name])
    return _metadata.tables[name]


# ------------------------------------------------------------------ models

class Customer(BaseModel):
    name: str
    phone: str
    email: str
    address: str

    @field_validator("name", "phone", "email", "address")
    @classmethod
    def not_blank(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError("Không được để trống")
        return v.strip()

    # Extras: phone ^0\d{9}$ and a plain email shape.
    @field_validator("phone")
    @classmethod
    def phone_shape(cls, v: str) -> str:
        if len(v) != 10 or not v.isdigit() or not v.startswith("0"):
            raise ValueError("Số điện thoại không hợp lệ")
        return v

    @field_validator("email")
    @classmethod
    def email_shape(cls, v: str) -> str:
        local, sep, domain = v.partition("@")
        if not sep or not local or "." not in domain or domain.startswith(".") or domain.endswith("."):
            raise ValueError("Email không hợp lệ")
        return v


class CartItemIn(BaseModel):
    product_id: str
    quantity: int = Field(ge=1)


class QuoteItemIn(BaseModel):
    # For quote any non-negative amount is accepted; stock is only reported.
    product_id: str
    quantity: int = Field(default=0, ge=0)


class QuoteIn(BaseModel):
    items: list[QuoteItemIn] = []


class OrderIn(BaseModel):
    customer: Customer
    items: list[CartItemIn]


class StatusIn(BaseModel):
    status: str

    @field_validator("status")
    @classmethod
    def known_status(cls, v: str) -> str:
        if v not in ORDER_STATUSES:
            raise ValueError("Trạng thái không hợp lệ")
        return v


# ------------------------------------------------------------------ helpers

def _now() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def _load_products(conn, product_ids: list[str]) -> dict:
    t = table("products")
    rows = conn.execute(
        sa.select(t).where(t.c.id.in_(product_ids))
    ).mappings().fetchall()
    return {row["id"]: row for row in rows}


def _order_dict(conn, row) -> dict:
    """`row` is a Mapping from .mappings().fetchone()."""
    t_lines = table("order_lines")
    lines = conn.execute(
        sa.select(t_lines).where(t_lines.c.order_code == row["code"])
    ).mappings().fetchall()
    return {
        "code": row["code"],
        "customer": {
            "name": row["customer_name"],
            "phone": row["customer_phone"],
            "email": row["customer_email"],
            "address": row["customer_address"],
        },
        "lines": [
            {
                "product_id": line["product_id"],
                "name": line["name"],
                "unit_price": line["unit_price"],
                "quantity": line["quantity"],
                "line_total": line["unit_price"] * line["quantity"],
            }
            for line in lines
        ],
        "subtotal": row["subtotal"],
        "shipping_fee": row["shipping_fee"],
        "total": row["total"],
        "status": row["status"],
        "created_at": row["created_at"],
    }


def _fetch_order(conn, code: str, *, lock: bool = False):
    t_orders = table("orders")
    statement = sa.select(t_orders).where(t_orders.c.code == code)
    if lock:
        statement = statement.with_for_update()
    row = conn.execute(statement).mappings().fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail="Không tìm thấy đơn hàng")
    return t_orders, row


def _check_items(conn, items: list[CartItemIn]):
    """Prices and stock from the DB. Raises 400/404/409.

    Quantities of the SAME product on several cart lines are merged BEFORE
    the stock check, so {d04:2} + {d04:2} against stock 3 fails as one ask
    of 4 instead of passing twice and driving the shelf negative.
    """
    if not items:
        raise HTTPException(status_code=400, detail="Giỏ hàng trống")

    merged: dict[str, int] = {}
    for item in items:
        if item.quantity < 1:
            raise HTTPException(status_code=400, detail="Số lượng phải từ 1")
        merged[item.product_id] = merged.get(item.product_id, 0) + item.quantity

    by_id = _load_products(conn, list(merged))
    priced = []
    for product_id, quantity in merged.items():
        row = by_id.get(product_id)
        if row is None:
            raise HTTPException(
                status_code=404, detail=f"Không tìm thấy sản phẩm {product_id}"
            )
        err = stock_error(row["name"], quantity, row["stock"])
        if err:
            raise HTTPException(status_code=409, detail=err)
        priced.append({
            "product_id": product_id,
            "name": row["name"],
            "image": _image_url(row["image"]),
            "unit_price": row["price"],
            "quantity": quantity,
            "stock": row["stock"],
        })
    return priced


def _image_url(image) -> str | None:
    if not image:
        return None
    s = str(image)
    return s if s.startswith("/") else "/" + s


# ------------------------------------------------------------------ routes

@router.post("/cart/quote")
def quote(body: QuoteIn) -> dict:
    with get_engine().connect() as conn:
        ids = [it.product_id for it in body.items]
        found = _load_products(conn, [i for i in ids if i])
        priced, missing = [], []
        for it in body.items:
            row = found.get(it.product_id)
            if row is None:
                if it.product_id:
                    missing.append(it.product_id)
                continue
            priced.append({
                "product_id": it.product_id,
                "name": row["name"],
                "image": _image_url(row["image"]),
                "unit_price": row["price"],
                "quantity": it.quantity,
                "stock": row["stock"],
            })
    result = compute_quote(priced)
    result["missing"] = missing
    return result


@router.post("/orders", status_code=201)
def create_order(body: OrderIn) -> dict:
    t_orders, t_lines, t_products = table("orders"), table("order_lines"), table("products")

    with get_engine().begin() as conn:
        db.transaction_lock(conn, db.ORDER_CODE_LOCK)
        priced = _check_items(conn, body.items)

        # The quote math (subtotal, shipping, total) lives in rules.py.
        subtotal = sum(p["unit_price"] * p["quantity"] for p in priced)
        fee = shipping_fee(subtotal)
        total = subtotal + fee

        count = conn.execute(sa.select(sa.func.count()).select_from(t_orders)).scalar() or 0
        code = f"TO-{count + 1:04d}"

        conn.execute(sa.insert(t_orders).values(
            code=code,
            customer_name=body.customer.name,
            customer_phone=body.customer.phone,
            customer_email=body.customer.email,
            customer_address=body.customer.address,
            subtotal=subtotal,
            shipping_fee=fee,
            total=total,
            status="New",
            created_at=_now(),
        ))
        for p in priced:
            conn.execute(sa.insert(t_lines).values(
                order_code=code,
                product_id=p["product_id"],
                name=p["name"],
                unit_price=p["unit_price"],
                quantity=p["quantity"],
            ))
            # Second guard: the UPDATE only lands while the shelf still has
            # enough. rowcount 0 means a race took the stock; 409 rolls the
            # whole transaction back (order + every stock change so far).
            res = conn.execute(
                sa.update(t_products)
                .where(t_products.c.id == p["product_id"])
                .where(t_products.c.stock >= p["quantity"])
                .values(stock=t_products.c.stock - p["quantity"])
            )
            if res.rowcount == 0:
                fresh = conn.execute(
                    sa.select(t_products.c.stock)
                    .where(t_products.c.id == p["product_id"])
                ).scalar()
                raise HTTPException(
                    status_code=409,
                    detail=stock_error(p["name"], p["quantity"], fresh or 0),
                )

        row = conn.execute(
            sa.select(t_orders).where(t_orders.c.code == code)
        ).mappings().fetchone()
        return _order_dict(conn, row)


@router.get("/orders")
def list_orders(phone: str | None = None) -> list:
    t_orders = table("orders")
    with get_engine().connect() as conn:
        stmt = sa.select(t_orders)
        if phone:
            stmt = stmt.where(t_orders.c.customer_phone == phone)
        stmt = stmt.order_by(t_orders.c.created_at.desc(), t_orders.c.code.desc())
        rows = conn.execute(stmt).mappings().fetchall()
        return [_order_dict(conn, row) for row in rows]


@router.get("/orders/{code}")
def get_order(code: str) -> dict:
    with get_engine().connect() as conn:
        _, row = _fetch_order(conn, code)
        return _order_dict(conn, row)


@router.patch("/orders/{code}")
def update_status(code: str, body: StatusIn) -> dict:
    t_orders, t_lines, t_products = table("orders"), table("order_lines"), table("products")

    with get_engine().begin() as conn:
        _, row = _fetch_order(conn, code, lock=True)
        if row["status"] == "Cancelled":
            raise HTTPException(status_code=409, detail="Đơn hàng đã bị huỷ")

        if body.status == "Cancelled" and row["status"] != "Cancelled":
            # Give every line back to the shelf (products still existing only).
            lines = conn.execute(
                sa.select(t_lines).where(t_lines.c.order_code == code)
            ).mappings().fetchall()
            for line in lines:
                conn.execute(
                    sa.update(t_products)
                    .where(t_products.c.id == line["product_id"])
                    .values(stock=t_products.c.stock + line["quantity"])
                )

        conn.execute(
            sa.update(t_orders)
            .where(t_orders.c.code == code)
            .values(status=body.status)
        )
        row = conn.execute(
            sa.select(t_orders).where(t_orders.c.code == code)
        ).mappings().fetchone()
        return _order_dict(conn, row)
