"""BE-1 database, catalog and metadata regression tests."""

from concurrent.futures import ThreadPoolExecutor

import pytest
import sqlalchemy as sa

from backend.app.db import engine, init_db, load_seed, order_lines, orders, products
from backend.seed import reset_db

PRODUCTS = "/api/products"
INPUT = {
    "name": "Máy thử nghiệm",
    "category": "laptop",
    "grade": "A",
    "battery": 80,
    "price": 300_000,
    "stock": 2,
    "description": "Sản phẩm thử nghiệm",
    "image": "/images/macbook-air-m1.jpg",
}


def test_seed_reset_restores_products_and_removes_orders(client):
    expected = sorted(
        ({**row, "image": f"/{row['image']}"} for row in load_seed()["products"]),
        key=lambda row: row["id"],
    )
    response = client.get(PRODUCTS)
    assert response.status_code == 200
    assert response.json() == expected
    assert len({row["id"] for row in response.json()}) == 10
    assert client.delete(f"{PRODUCTS}/d01").status_code == 204
    assert client.post(PRODUCTS, json=INPUT).status_code == 201
    with engine.begin() as conn:
        conn.execute(orders.insert().values(
            code="TO-0001", customer_name="Test", customer_phone="0901234567",
            customer_email="test@example.com", customer_address="Test",
            subtotal=300_000, shipping_fee=30_000, total=330_000,
            status="New", created_at="2026-12-05T03:00:00Z",
        ))
        conn.execute(order_lines.insert().values(
            order_code="TO-0001", product_id="d11", name=INPUT["name"],
            unit_price=INPUT["price"], quantity=1,
        ))
    for _ in range(2):
        reset_db()
        assert client.get(PRODUCTS).json() == expected
        with engine.connect() as conn:
            assert conn.scalar(sa.select(sa.func.count()).select_from(orders)) == 0
            assert conn.scalar(sa.select(sa.func.count()).select_from(order_lines)) == 0


def test_init_preserves_data_and_reseeds_an_empty_catalog(client):
    row = client.post(PRODUCTS, json=INPUT).json()
    init_db()
    assert client.get(f"{PRODUCTS}/{row['id']}").json() == row
    with engine.begin() as conn:
        conn.execute(products.delete())
    init_db()
    assert len(client.get(PRODUCTS).json()) == 10


def test_details_and_missing_product(client):
    response = client.get(f"{PRODUCTS}/d01")
    assert response.status_code == 200
    assert response.json()["name"] == "MacBook Air M1"
    for method, kwargs in (("GET", {}), ("PUT", {"json": INPUT}), ("DELETE", {})):
        response = client.request(method, f"{PRODUCTS}/missing", **kwargs)
        assert response.status_code == 404
        assert isinstance(response.json()["detail"], str)


@pytest.mark.parametrize(("params", "ids"), [
    ({"q": "mAcBoOk"}, ["d01"]),
    ({"q": "SẠC"}, ["d09"]),
    ({"q": "%"}, []),
    ({"q": "' OR 1=1 --"}, []),
    ({"category": "laptop"}, ["d01", "d02", "d03"]),
    ({"grade": "Parts"}, ["d06"]),
    ({"q": "pad", "category": "laptop", "grade": "B"}, ["d02"]),
    ({"category": "laptop", "grade": "Parts"}, []),
])
def test_search_and_filters(client, params, ids):
    response = client.get(PRODUCTS, params=params)
    assert response.status_code == 200
    assert [row["id"] for row in response.json()] == ids


@pytest.mark.parametrize("sort", ["price_asc", "price_desc", "battery_asc", "battery_desc"])
def test_sort(client, sort):
    key, direction = sort.split("_")
    response = client.get(PRODUCTS, params={"sort": sort})
    assert response.status_code == 200
    rows = response.json()
    values = [row[key] for row in rows if row[key] is not None]
    assert values == sorted(values, reverse=direction == "desc")
    if key == "battery":
        assert [row["battery"] for row in rows[-2:]] == [None, None]


def test_create_update_delete_and_allocate_after_deleting_seed(client):
    assert client.delete(f"{PRODUCTS}/d03").status_code == 204
    response = client.post(PRODUCTS, json=INPUT)
    assert response.status_code == 201
    assert response.json() == {"id": "d11", **INPUT}
    updated = {**INPUT, "name": "Phụ kiện", "category": "phu-kien", "battery": None, "image": None}
    response = client.put(f"{PRODUCTS}/d11", json=updated)
    assert response.status_code == 200
    assert response.json() == {"id": "d11", **updated}
    assert client.get(f"{PRODUCTS}/d11").json() == response.json()
    assert client.post(PRODUCTS, json=INPUT).json()["id"] == "d12"
    response = client.delete(f"{PRODUCTS}/d11")
    assert response.status_code == 204 and response.content == b""
    assert client.get(f"{PRODUCTS}/d11").status_code == 404
    assert client.post(PRODUCTS, json=INPUT).json()["id"] == "d13"


def test_simultaneous_creates_get_unique_ids(client):
    with ThreadPoolExecutor(max_workers=4) as pool:
        responses = list(pool.map(lambda _: client.post(PRODUCTS, json=INPUT), range(8)))
    assert all(response.status_code == 201 for response in responses)
    assert {response.json()["id"] for response in responses} == {f"d{i}" for i in range(11, 19)}


def test_delete_preserves_order_history_and_reserves_product_id(client):
    product = client.post(PRODUCTS, json=INPUT).json()
    with engine.begin() as conn:
        conn.execute(orders.insert().values(
            code="TO-0001", customer_name="Test", customer_phone="0901234567",
            customer_email="test@example.com", customer_address="Test",
            subtotal=300_000, shipping_fee=30_000, total=330_000,
            status="New", created_at="2026-12-05T03:00:00Z",
        ))
        conn.execute(order_lines.insert().values(
            order_code="TO-0001", product_id=product["id"], name=product["name"],
            unit_price=product["price"], quantity=1,
        ))
    assert client.delete(f"{PRODUCTS}/{product['id']}").status_code == 204
    assert client.post(PRODUCTS, json=INPUT).json()["id"] == "d12"
    with engine.connect() as conn:
        line = conn.execute(sa.select(order_lines)).mappings().one()
        assert (line["product_id"], line["name"]) == (product["id"], product["name"])


@pytest.mark.parametrize(("changes", "field"), [
    ({"category": "invalid"}, "category"),
    ({"grade": "D"}, "grade"),
    ({"name": "  "}, "name"),
    ({"battery": -1}, "battery"),
    ({"battery": 101}, "battery"),
    ({"battery": None}, "battery"),
    ({"category": "phu-kien", "battery": 50}, "battery"),
    ({"price": -1}, "price"),
    ({"stock": -1}, "stock"),
    ({"stock": 1.5}, "stock"),
    ({"price": "300000"}, "price"),
    ({"image": "/images/missing.jpg"}, "image"),
    ({"image": "/images/../seed-products.json"}, "image"),
])
def test_validation_applies_to_post_and_put(client, changes, field):
    payload = {**INPUT, **changes}
    for response in (client.post(PRODUCTS, json=payload), client.put(f"{PRODUCTS}/d01", json=payload)):
        assert response.status_code == 422
        assert field in {error["loc"][-1] for error in response.json()["detail"]}


def test_device_battery_field_is_required(client):
    payload = {key: value for key, value in INPUT.items() if key != "battery"}
    response = client.post(PRODUCTS, json=payload)
    assert response.status_code == 422
    assert response.json()["detail"][0]["loc"] == ["body", "battery"]


def test_meta(client):
    seed = load_seed()
    response = client.get("/api/meta")
    assert response.status_code == 200
    assert response.json() == {
        "categories": seed["categories"],
        "grades": seed["grades"],
        "statuses": ["New", "Shipping", "Completed", "Cancelled"],
        "shipping": {"fee": 30_000, "free_from": 500_000},
    }


def test_images(client):
    response = client.get("/api/images")
    assert response.status_code == 200
    assert response.json() == sorted(f"/{row['image']}" for row in load_seed()["products"])
    for path in response.json():
        image = client.get(path)
        assert image.status_code == 200
        assert image.headers["content-type"].startswith("image/")
    assert client.get("/images/%2e%2e/seed-products.json").status_code == 404
