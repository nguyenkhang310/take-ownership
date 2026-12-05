"""Shared SQLite engine and SQLAlchemy Core schema."""

import json
import os
import sqlite3
from pathlib import Path

import sqlalchemy as sa
from sqlalchemy.engine import URL

ROOT = Path(__file__).resolve().parents[2]
SEED_DIR = ROOT / "seed"
DB_PATH = Path(os.environ.get("TO_DB_PATH", ROOT / "backend" / "shop.db"))
DB_PATH.parent.mkdir(parents=True, exist_ok=True)
engine = sa.create_engine(
    URL.create("sqlite", database=str(DB_PATH)), connect_args={"autocommit": False}
)
metadata = sa.MetaData()


@sa.event.listens_for(engine, "connect")
def configure_connection(connection: sqlite3.Connection, _record) -> None:
    connection.setconfig(sqlite3.SQLITE_DBCONFIG_ENABLE_FKEY, True)
    connection.create_function("casefold", 1, str.casefold, deterministic=True)


products = sa.Table(
    "products", metadata,
    sa.Column("id", sa.String, primary_key=True),
    sa.Column("name", sa.String, nullable=False),
    sa.Column("category", sa.String, nullable=False),
    sa.Column("grade", sa.String, nullable=False),
    sa.Column("battery", sa.Integer),
    sa.Column("price", sa.Integer, nullable=False),
    sa.Column("stock", sa.Integer, nullable=False),
    sa.Column("description", sa.String, nullable=False),
    sa.Column("image", sa.String),
)
products.append_constraint(sa.CheckConstraint(products.c.price >= 0, name="product_price_nonnegative"))
products.append_constraint(sa.CheckConstraint(products.c.stock >= 0, name="product_stock_nonnegative"))
products.append_constraint(sa.CheckConstraint(
    sa.or_(
        sa.and_(products.c.category == "phu-kien", products.c.battery.is_(None)),
        sa.and_(
            products.c.category != "phu-kien",
            products.c.battery.is_not(None),
            products.c.battery.between(0, 100),
        ),
    ),
    name="product_battery_by_category",
))

orders = sa.Table(
    "orders", metadata,
    sa.Column("code", sa.String, primary_key=True),
    sa.Column("customer_name", sa.String, nullable=False),
    sa.Column("customer_phone", sa.String, nullable=False),
    sa.Column("customer_email", sa.String, nullable=False),
    sa.Column("customer_address", sa.String, nullable=False),
    sa.Column("subtotal", sa.Integer, nullable=False),
    sa.Column("shipping_fee", sa.Integer, nullable=False),
    sa.Column("total", sa.Integer, nullable=False),
    sa.Column("status", sa.String, nullable=False),
    sa.Column("created_at", sa.String, nullable=False),
)

order_lines = sa.Table(
    "order_lines", metadata,
    sa.Column("id", sa.Integer, primary_key=True, autoincrement=True),
    sa.Column("order_code", sa.String, sa.ForeignKey("orders.code"), nullable=False, index=True),
    # Keep the order-line snapshot when a product is deleted.
    sa.Column("product_id", sa.String, nullable=False),
    sa.Column("name", sa.String, nullable=False),
    sa.Column("unit_price", sa.Integer, nullable=False),
    sa.Column("quantity", sa.Integer, nullable=False),
    sqlite_autoincrement=True,
)


def load_seed() -> dict:
    with (SEED_DIR / "seed-products.json").open(encoding="utf-8") as source:
        return json.load(source)


def seed_products() -> list[dict]:
    return [
        {**row, "image": "/" + row["image"].lstrip("/") if row["image"] else None}
        for row in load_seed()["products"]
    ]


def init_db() -> None:
    """Create tables and seed an empty catalog while preserving existing records."""
    with engine.begin() as conn:
        metadata.create_all(conn)
        if conn.scalar(sa.select(products.c.id).limit(1)) is None:
            conn.execute(products.insert(), seed_products())
