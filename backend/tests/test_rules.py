"""Unit tests for the shipping and stock rules. Pure functions, no DB."""

from backend.app.rules import (
    FREE_SHIPPING_FROM,
    SHIPPING_FEE,
    compute_quote,
    shipping_fee,
    stock_error,
    total_price,
)


class TestShippingFee:
    def test_below_free_threshold(self):
        assert shipping_fee(499_999) == 30_000

    def test_exactly_free_threshold(self):
        assert shipping_fee(500_000) == 0

    def test_empty_cart(self):
        assert shipping_fee(0) == 0

    def test_above_threshold(self):
        assert shipping_fee(14_900_000) == 0

    def test_one_vnd_cart(self):
        assert shipping_fee(1) == SHIPPING_FEE

    def test_constants(self):
        assert SHIPPING_FEE == 30_000
        assert FREE_SHIPPING_FROM == 500_000


class TestTotalPrice:
    def test_total_with_shipping(self):
        assert total_price(190_000) == 220_000

    def test_total_free_shipping(self):
        assert total_price(500_000) == 500_000


class TestStockError:
    def test_sold_out(self):
        assert stock_error("Dell XPS 13", 1, 0) == "Dell XPS 13 chỉ còn 0 sản phẩm"

    def test_over_stock(self):
        assert stock_error("iPhone 13 Pro", 4, 3) == "iPhone 13 Pro chỉ còn 3 sản phẩm"

    def test_exact_stock_ok(self):
        assert stock_error("iPhone 13 Pro", 3, 3) is None

    def test_in_stock_ok(self):
        assert stock_error("MacBook Air M1", 1, 4) is None


class TestComputeQuote:
    def _item(self, **over):
        item = {
            "product_id": "d01",
            "name": "MacBook Air M1",
            "image": "/images/macbook-air-m1.jpg",
            "unit_price": 14_900_000,
            "quantity": 1,
            "stock": 4,
        }
        item.update(over)
        return item

    def test_single_line(self):
        quote = compute_quote([self._item()])
        assert quote["subtotal"] == 14_900_000
        assert quote["shipping_fee"] == 0  # >= 500000
        assert quote["total"] == 14_900_000
        assert quote["lines"][0]["line_total"] == 14_900_000

    def test_two_lines_with_shipping(self):
        # Two chargers: 190000 + 190000 = 380000 < 500000, so shipping applies.
        quote = compute_quote([
            self._item(product_id="d09", name="Sạc USB-C 20 W", unit_price=190_000, quantity=1, stock=30),
            self._item(product_id="d09b", name="Sạc USB-C 20 W", unit_price=190_000, quantity=1, stock=30),
        ])
        assert quote["subtotal"] == 380_000
        assert quote["shipping_fee"] == 30_000
        assert quote["total"] == 410_000

    def test_empty_cart(self):
        quote = compute_quote([])
        assert quote["subtotal"] == 0
        assert quote["shipping_fee"] == 0
        assert quote["total"] == 0
        assert quote["lines"] == []
