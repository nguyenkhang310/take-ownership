"""Database: SQLAlchemy Core tables and engine. Owner: Thạch (BE-1).

Contract with the rest of the backend:
- DB_PATH comes from the TO_DB_PATH environment variable (tests set their own).
- `engine` is the SQLAlchemy engine; `init_db()` creates the tables and,
  when the products table is empty, loads seed/seed-products.json.
"""

import os
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DB_PATH = Path(os.environ.get("TO_DB_PATH", ROOT / "backend" / "shop.db"))
