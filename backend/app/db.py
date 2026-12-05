"""SQLite locally; PostgreSQL for persistent storage on Vercel."""

import json
import os
import sqlite3
from pathlib import Path

import sqlalchemy as sa
from sqlalchemy.engine import URL

ROOT = Path(__file__).resolve().parents[2]
SEED_DIR = ROOT / "seed"
DB_PATH = Path(os.environ.get("TO_DB_PATH", ROOT / "backend" / "shop.db"))
# An explicit local path also isolates tests from any production DATABASE_URL.
DATABASE_URL = "" if os.environ.get("TO_DB_PATH") else (
    os.environ.get("DATABASE_URL") or os.environ.get("POSTGRES_URL") or ""
).strip()
METADATA_LOCK = 804201
PRODUCT_ID_LOCK = 804202
ORDER_CODE_LOCK = 804203

if DATABASE_URL:
    database_url = sa.engine.make_url(DATABASE_URL)
    if database_url.drivername in ("postgres", "postgresql"):
        database_url = database_url.set(drivername="postgresql+psycopg")
    if database_url.drivername != "postgresql+psycopg":
        raise ValueError("DATABASE_URL must be a PostgreSQL connection URL")
    engine = sa.create_engine(
        database_url, poolclass=sa.pool.NullPool,
        connect_args={"connect_timeout": 10, "prepare_threshold": None},
    )
else:
    if os.environ.get("VERCEL") and not os.environ.get("TO_DB_PATH"):
        raise RuntimeError("Set DATABASE_URL on Vercel before deploying; local SQLite is not persistent there")
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    engine = sa.create_engine(
        URL.create("sqlite", database=str(DB_PATH)), connect_args={"autocommit": False}
    )
metadata = sa.MetaData()


@sa.event.listens_for(engine, "connect")
def configure_connection(connection: sqlite3.Connection, _record) -> None:
    if engine.dialect.name == "sqlite":
        connection.setconfig(sqlite3.SQLITE_DBCONFIG_ENABLE_FKEY, True)
        connection.create_function("casefold", 1, str.casefold, deterministic=True)


def transaction_lock(conn: sa.Connection, key: int) -> None:
    """Serialize shared writes across serverless instances until the transaction ends."""
    if conn.dialect.name == "postgresql":
        conn.execute(sa.select(sa.func.pg_advisory_xact_lock(key)))


products = sa.Table(
    "products", metadata,
    sa.Column("id", sa.String, primary_key=True),
    sa.Column("name", sa.String, nullable=False),
    sa.Column("category", sa.String, nullable=False),
    sa.Column("grade", sa.String, nullable=False),
    sa.Column("battery", sa.Integer),
    sa.Column("price", sa.BigInteger, nullable=False),
    sa.Column("stock", sa.BigInteger, nullable=False),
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
    sa.Column("subtotal", sa.BigInteger, nullable=False),
    sa.Column("shipping_fee", sa.BigInteger, nullable=False),
    sa.Column("total", sa.BigInteger, nullable=False),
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
    sa.Column("unit_price", sa.BigInteger, nullable=False),
    sa.Column("quantity", sa.BigInteger, nullable=False),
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
        transaction_lock(conn, METADATA_LOCK)
        metadata.create_all(conn)
        if conn.scalar(sa.select(products.c.id).limit(1)) is None:
            conn.execute(products.insert(), seed_products())
