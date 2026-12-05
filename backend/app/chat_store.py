"""Chat storage: conversations between customers, the AI assistant and the seller.

Owner: Lead. Uses the same SQLite file as the shop (SQLAlchemy Core, no raw SQL).
The chat tables live in their own MetaData so they never interfere with BE-1's
products/orders tables; they are created on first use.
"""

import json
import secrets
from datetime import datetime, timezone

import sqlalchemy as sa

from backend.app import db

metadata = sa.MetaData()

chat_sessions = sa.Table(
    "chat_sessions",
    metadata,
    sa.Column("id", sa.String, primary_key=True),
    sa.Column("customer_name", sa.String, nullable=True),
    # "ai": the assistant answers. "human": the seller took over, the AI stays quiet.
    sa.Column("mode", sa.String, nullable=False, default="ai"),
    # The customer asked for a person, or the AI could not help.
    sa.Column("needs_human", sa.Boolean, nullable=False, default=False),
    sa.Column("created_at", sa.String, nullable=False),
    sa.Column("updated_at", sa.String, nullable=False),
)

chat_messages = sa.Table(
    "chat_messages",
    metadata,
    sa.Column("id", sa.Integer, primary_key=True, autoincrement=True),
    sa.Column("session_id", sa.String, sa.ForeignKey("chat_sessions.id"), nullable=False),
    sa.Column("role", sa.String, nullable=False),  # customer | assistant | seller
    sa.Column("text", sa.String, nullable=False),
    sa.Column("product_ids", sa.String, nullable=False, default="[]"),  # JSON list
    sa.Column("created_at", sa.String, nullable=False),
)

_products_meta = sa.MetaData()
_engine = None


def engine() -> sa.Engine:
    """BE-1's engine when db.py provides one, else an engine on the same file."""
    global _engine
    shared = getattr(db, "engine", None)
    if shared is not None:
        return shared
    if _engine is None:
        _engine = sa.create_engine(f"sqlite:///{db.DB_PATH}")
    return _engine


def ensure_tables(eng: sa.Engine) -> None:
    with eng.begin() as conn:
        db.transaction_lock(conn, db.METADATA_LOCK)
        metadata.create_all(conn, checkfirst=True)


def shop_table(eng: sa.Engine, name: str) -> sa.Table:
    """BE-1's table object (products, orders, order_lines), or the reflected one."""
    t = getattr(db, name, None)
    if isinstance(t, sa.Table):
        return t
    if name not in _products_meta.tables:
        _products_meta.reflect(bind=eng, only=[name])
    return _products_meta.tables[name]


def products_table(eng: sa.Engine) -> sa.Table:
    return shop_table(eng, "products")


def all_orders(conn) -> list[dict]:
    """Orders with their lines, newest first (read-only, for the seller assistant)."""
    o, ln = shop_table(conn.engine, "orders"), shop_table(conn.engine, "order_lines")
    orders = [dict(r._mapping) for r in conn.execute(sa.select(o).order_by(o.c.created_at.desc(), o.c.code.desc()))]
    lines = [dict(r._mapping) for r in conn.execute(sa.select(ln))]
    for order in orders:
        order["lines"] = [{"name": x["name"], "quantity": x["quantity"]} for x in lines if x["order_code"] == order["code"]]
    return orders


def now() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def new_session_id() -> str:
    # Unguessable: the id is what lets a customer read their own conversation.
    return secrets.token_urlsafe(16)


def image_url(image) -> str | None:
    if not image:
        return None
    s = str(image)
    return s if s.startswith("/") else "/" + s


def product_dict(row, t: sa.Table) -> dict:
    row = row._mapping
    return {
        "id": row[t.c.id],
        "name": row[t.c.name],
        "category": row[t.c.category],
        "grade": row[t.c.grade],
        "battery": row[t.c.battery],
        "price": row[t.c.price],
        "stock": row[t.c.stock],
        "description": row[t.c.description],
        "image": image_url(row[t.c.image]),
    }


def all_products(conn) -> list[dict]:
    t = products_table(conn.engine)
    rows = conn.execute(sa.select(t).order_by(t.c.id)).fetchall()
    return [product_dict(r, t) for r in rows]


def message_dict(row, products_by_id: dict) -> dict:
    ids = json.loads(row.product_ids or "[]")
    return {
        "id": row.id,
        "role": row.role,
        "text": row.text,
        "products": [products_by_id[i] for i in ids if i in products_by_id],
        "created_at": row.created_at,
    }


def session_dict(row) -> dict:
    return {
        "id": row.id,
        "customer_name": row.customer_name,
        "mode": row.mode,
        "needs_human": bool(row.needs_human),
        "created_at": row.created_at,
        "updated_at": row.updated_at,
    }
