"""Shared pytest setup: every test run uses its own throwaway database."""

import os
import tempfile
from pathlib import Path

# Must be set before the app (and db.py) is imported.
_TMP = Path(tempfile.mkdtemp(prefix="take-ownership-test-"))
os.environ["TO_DB_PATH"] = str(_TMP / "test.db")
# Tests never call Gemini: the assistant uses its offline fallback.
os.environ["GEMINI_API_KEY"] = ""

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from backend.app.main import app  # noqa: E402
from backend.seed import reset_db  # noqa: E402


@pytest.fixture
def client():
    """A test client on a freshly seeded database (10 products, no orders, no chats)."""
    reset_db()
    from backend.app import chat_store  # chat tables are not part of the shop seed

    chat_store.metadata.drop_all(chat_store.engine())
    with TestClient(app) as c:
        yield c
