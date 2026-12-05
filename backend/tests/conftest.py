"""Shared pytest setup: every test run uses its own throwaway database."""

import os
import tempfile
import uuid
from pathlib import Path

# Must be set before the app (and db.py) is imported.
_POSTGRES_TEST_URL = os.environ.get("TEST_DATABASE_URL", "")
_SCHEMA = "test_" + uuid.uuid4().hex if _POSTGRES_TEST_URL else None
if _POSTGRES_TEST_URL:
    os.environ.pop("TO_DB_PATH", None)
    os.environ["DATABASE_URL"] = _POSTGRES_TEST_URL
else:
    _TMP = Path(tempfile.mkdtemp(prefix="take-ownership-test-"))
    os.environ["TO_DB_PATH"] = str(_TMP / "test.db")
# Tests never call Gemini: the assistant uses its offline fallback.
os.environ["GEMINI_API_KEY"] = ""

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from backend.app import db  # noqa: E402

if _SCHEMA:
    with db.engine.begin() as conn:
        conn.exec_driver_sql(f'CREATE SCHEMA "{_SCHEMA}"')
    # Every table, foreign key, seed/reset and query stays inside this throwaway
    # schema. Never drop or seed tables in the production/public schema.
    db.engine = db.engine.execution_options(schema_translate_map={None: _SCHEMA})

from backend.app.main import app  # noqa: E402
from backend.seed import reset_db  # noqa: E402


@pytest.fixture(scope="session", autouse=True)
def cleanup_postgres_schema():
    yield
    if _SCHEMA:
        with db.engine.begin() as conn:
            conn.exec_driver_sql(f'DROP SCHEMA "{_SCHEMA}" CASCADE')
        db.engine.dispose()


@pytest.fixture
def client():
    """A test client on a freshly seeded database (10 products, no orders, no chats)."""
    reset_db()
    from backend.app import chat_store  # chat tables are not part of the shop seed

    chat_store.metadata.drop_all(chat_store.engine())
    with TestClient(app) as c:
        yield c
