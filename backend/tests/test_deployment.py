"""Deployment routing, database configuration and PostgreSQL concurrency."""
import os
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor

import pytest

from backend.app import db


def test_unknown_api_never_falls_back_to_storefront(client):
    response = client.get("/api/does-not-exist", headers={"Accept": "text/html"})
    assert response.status_code == 404
    assert response.headers["content-type"].startswith("application/json")


def test_frontend_deep_links_and_api_share_one_app(client):
    if not (db.ROOT / "frontend/dist/index.html").exists():
        pytest.skip("Run npm run build -w frontend before testing built frontend routes")
    for path in ("/", "/products/d01", "/cart", "/checkout", "/admin/chat"):
        response = client.get(path, headers={"Accept": "text/html"})
        assert response.status_code == 200
        assert '<div id="root">' in response.text
    assert client.get("/api/health").json() == {"ok": True}


def test_vercel_requires_persistent_database():
    env = {**os.environ, "VERCEL": "1"}
    for key in ("TO_DB_PATH", "DATABASE_URL", "POSTGRES_URL"):
        env.pop(key, None)
    result = subprocess.run([sys.executable, "-c", "import backend.app.db"], env=env, capture_output=True, text=True, cwd=db.ROOT)
    assert result.returncode != 0
    assert "Set DATABASE_URL on Vercel" in result.stderr


def test_local_database_path_overrides_production_url(tmp_path):
    target = tmp_path / "isolated.db"
    env = {**os.environ, "TO_DB_PATH": str(target), "DATABASE_URL": "postgresql://unused:unused@invalid/test", "VERCEL": "1"}
    result = subprocess.run([sys.executable, "-c", "from backend.app.db import engine; print(engine.dialect.name)"], env=env, capture_output=True, text=True, cwd=db.ROOT)
    assert result.returncode == 0
    assert result.stdout.strip() == "sqlite"


postgres_only = pytest.mark.skipif(db.engine.dialect.name != "postgresql", reason="Requires TEST_DATABASE_URL; always uses an isolated schema")
CUSTOMER = {"name": "Deploy test", "phone": "0901234567", "email": "deploy@example.com", "address": "Test address"}


@postgres_only
def test_postgres_simultaneous_orders_have_unique_codes(client):
    def buy(_):
        return client.post("/api/orders", json={"customer": CUSTOMER, "items": [{"product_id": "d09", "quantity": 1}]})
    with ThreadPoolExecutor(max_workers=4) as pool:
        responses = list(pool.map(buy, range(8)))
    assert all(response.status_code == 201 for response in responses)
    assert len({response.json()["code"] for response in responses}) == 8
    assert client.get("/api/products/d09").json()["stock"] == 22


@postgres_only
def test_postgres_simultaneous_cancellations_restock_once(client):
    order = client.post("/api/orders", json={"customer": CUSTOMER, "items": [{"product_id": "d09", "quantity": 1}]}).json()
    with ThreadPoolExecutor(max_workers=2) as pool:
        responses = list(pool.map(lambda _: client.patch(f'/api/orders/{order["code"]}', json={"status": "Cancelled"}), range(2)))
    assert sorted(response.status_code for response in responses) == [200, 409]
    assert client.get("/api/products/d09").json()["stock"] == 30


@postgres_only
def test_postgres_concurrent_startups_keep_one_seed_catalog(client):
    with db.engine.begin() as conn:
        db.metadata.drop_all(conn)
    with ThreadPoolExecutor(max_workers=4) as pool:
        list(pool.map(lambda _: db.init_db(), range(4)))
    assert len(client.get("/api/products").json()) == 10
