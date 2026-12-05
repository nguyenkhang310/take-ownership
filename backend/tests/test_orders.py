"""Order API tests: stock rules, transaction safety, cancel-restock.

Uses the shared `client` fixture (fresh seeded DB: 10 products, no orders).
These pass once BE-1's db.py/seed are in place.
"""

CUSTOMER = {
    "name": "Nguyễn Văn An",
    "phone": "0901234567",
    "email": "an@example.com",
    "address": "12 Nguyễn Huệ, Quận 1, TP.HCM",
}


def _post_order(client, items, customer=CUSTOMER):
    return client.post("/api/orders", json={"customer": customer, "items": items})


def _stock(client, product_id):
    res = client.get(f"/api/products/{product_id}")
    assert res.status_code == 200
    return res.json()["stock"]


class TestBuyFailures:
    def test_sold_out_returns_409(self, client):
        res = _post_order(client, [{"product_id": "d03", "quantity": 1}])
        assert res.status_code == 409
        assert "chỉ còn 0" in res.json()["detail"]

    def test_over_stock_returns_409_and_keeps_stock(self, client):
        res = _post_order(client, [{"product_id": "d04", "quantity": 4}])
        assert res.status_code == 409
        assert _stock(client, "d04") == 3  # untouched

    def test_duplicate_lines_merge_before_stock_check(self, client):
        # {d04: 2} + {d04: 2} asks for 4 in total against stock 3.
        res = _post_order(client, [
            {"product_id": "d04", "quantity": 2},
            {"product_id": "d04", "quantity": 2},
        ])
        assert res.status_code == 409
        assert "chỉ còn 3" in res.json()["detail"]
        assert _stock(client, "d04") == 3  # untouched

    def test_duplicate_lines_valid_merge_into_one(self, client):
        res = _post_order(client, [
            {"product_id": "d05", "quantity": 1},
            {"product_id": "d05", "quantity": 1},
        ])
        assert res.status_code == 201
        order = res.json()
        assert len(order["lines"]) == 1
        assert order["lines"][0]["quantity"] == 2
        assert order["subtotal"] == 4_900_000 * 2
        assert _stock(client, "d05") == 6

    def test_unknown_product_returns_404(self, client):
        res = _post_order(client, [{"product_id": "d99", "quantity": 1}])
        assert res.status_code == 404
        assert client.get("/api/orders").json() == []

    def test_missing_customer_field_returns_422_no_order(self, client):
        bad = dict(CUSTOMER)
        del bad["email"]
        res = _post_order(client, [{"product_id": "d05", "quantity": 1}], customer=bad)
        assert res.status_code == 422
        assert client.get("/api/orders").json() == []

    def test_blank_customer_field_returns_422(self, client):
        bad = dict(CUSTOMER, name="   ")
        res = _post_order(client, [{"product_id": "d05", "quantity": 1}], customer=bad)
        assert res.status_code == 422
        assert client.get("/api/orders").json() == []

    def test_empty_items_returns_400(self, client):
        res = _post_order(client, [])
        assert res.status_code == 400


class TestBuySuccess:
    def test_valid_order_lowers_stock(self, client):
        res = _post_order(client, [
            {"product_id": "d05", "quantity": 2},
            {"product_id": "d09", "quantity": 1},
        ])
        assert res.status_code == 201
        order = res.json()
        assert order["code"] == "TO-0001"
        assert order["status"] == "New"
        assert order["subtotal"] == 4_900_000 * 2 + 190_000
        assert order["shipping_fee"] == 0  # 9.990.000 >= 500.000
        assert order["total"] == order["subtotal"]

        assert _stock(client, "d05") == 6
        assert _stock(client, "d09") == 29

    def test_order_code_increments(self, client):
        first = _post_order(client, [{"product_id": "d01", "quantity": 1}]).json()
        second = _post_order(client, [{"product_id": "d02", "quantity": 1}]).json()
        assert first["code"] == "TO-0001"
        assert second["code"] == "TO-0002"

    def test_small_order_pays_shipping(self, client):
        res = _post_order(client, [{"product_id": "d09", "quantity": 1}])
        order = res.json()
        assert order["subtotal"] == 190_000
        assert order["shipping_fee"] == 30_000
        assert order["total"] == 220_000

    def test_get_orders_newest_first(self, client):
        _post_order(client, [{"product_id": "d01", "quantity": 1}])
        _post_order(client, [{"product_id": "d02", "quantity": 1}])
        orders = client.get("/api/orders").json()
        assert len(orders) == 2
        assert orders[0]["code"] == "TO-0002"
        assert orders[1]["code"] == "TO-0001"

    def test_get_order_by_code(self, client):
        created = _post_order(client, [{"product_id": "d01", "quantity": 1}]).json()
        res = client.get(f"/api/orders/{created['code']}")
        assert res.status_code == 200
        assert res.json()["code"] == created["code"]
        assert res.json()["lines"][0]["product_id"] == "d01"

    def test_get_unknown_order_404(self, client):
        assert client.get("/api/orders/TO-9999").status_code == 404

    def test_list_orders_by_phone(self, client):
        other = dict(CUSTOMER, name="Trần Thị B", phone="0912345678")
        _post_order(client, [{"product_id": "d01", "quantity": 1}])
        _post_order(client, [{"product_id": "d02", "quantity": 1}], customer=other)
        mine = client.get("/api/orders?phone=0901234567").json()
        assert len(mine) == 1
        assert mine[0]["customer"]["name"] == "Nguyễn Văn An"


class TestCancel:
    def test_cancel_restores_stock(self, client):
        res = _post_order(client, [{"product_id": "d06", "quantity": 2}])
        code = res.json()["code"]
        assert _stock(client, "d06") == 0

        res = client.patch(f"/api/orders/{code}", json={"status": "Cancelled"})
        assert res.status_code == 200
        assert res.json()["status"] == "Cancelled"
        assert _stock(client, "d06") == 2

    def test_cancelled_order_cannot_change_again(self, client):
        code = _post_order(client, [{"product_id": "d05", "quantity": 1}]).json()["code"]
        client.patch(f"/api/orders/{code}", json={"status": "Cancelled"})
        res = client.patch(f"/api/orders/{code}", json={"status": "Shipping"})
        assert res.status_code == 409

    def test_status_change_no_restock(self, client):
        code = _post_order(client, [{"product_id": "d05", "quantity": 1}]).json()["code"]
        assert _stock(client, "d05") == 7
        res = client.patch(f"/api/orders/{code}", json={"status": "Shipping"})
        assert res.status_code == 200
        assert res.json()["status"] == "Shipping"
        assert _stock(client, "d05") == 7  # unchanged


class TestQuote:
    def test_quote_uses_db_prices(self, client):
        res = client.post("/api/cart/quote", json={
            "items": [{"product_id": "d01", "quantity": 2}]
        })
        assert res.status_code == 200
        quote = res.json()
        assert quote["subtotal"] == 29_800_000
        assert quote["shipping_fee"] == 0
        assert quote["total"] == 29_800_000
        assert quote["lines"][0]["stock"] == 4

    def test_quote_reports_missing(self, client):
        res = client.post("/api/cart/quote", json={
            "items": [{"product_id": "d99", "quantity": 1}]
        })
        assert res.json()["missing"] == ["d99"]
        assert res.json()["subtotal"] == 0

    def test_quote_rejects_bad_quantity_type(self, client):
        res = client.post("/api/cart/quote", json={
            "items": [{"product_id": "d09", "quantity": "abc"}]
        })
        assert res.status_code == 422

    def test_quote_rejects_negative_quantity(self, client):
        res = client.post("/api/cart/quote", json={
            "items": [{"product_id": "d09", "quantity": -1}]
        })
        assert res.status_code == 422

    def test_quote_without_items_key(self, client):
        res = client.post("/api/cart/quote", json={})
        assert res.status_code == 200
        assert res.json()["total"] == 0


class TestAdminOverview:
    def test_overview(self, client):
        _post_order(client, [{"product_id": "d01", "quantity": 1}])  # 14.900.000, free ship
        code = _post_order(client, [{"product_id": "d09", "quantity": 1}]).json()["code"]  # 220.000
        _ = code
        res = client.get("/api/admin/overview")
        assert res.status_code == 200
        data = res.json()
        assert data["revenue"] == 14_900_000 + 220_000
        assert data["order_count"] == 2
        low = {p["id"] for p in data["low_stock"]}
        assert "d03" in low  # sold out counts as low
        assert "d08" in low

    def test_overview_excludes_cancelled(self, client):
        _post_order(client, [{"product_id": "d01", "quantity": 1}])
        code = _post_order(client, [{"product_id": "d02", "quantity": 1}]).json()["code"]
        client.patch(f"/api/orders/{code}", json={"status": "Cancelled"})
        res = client.get("/api/admin/overview").json()
        assert res["revenue"] == 14_900_000
        assert res["order_count"] == 2  # count keeps cancelled orders
