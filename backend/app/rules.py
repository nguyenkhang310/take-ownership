"""Shipping and stock rules, in one place. Owner: Đức (BE-2).

Pure functions only: no database access here, so they are unit-testable
without any fixture. The routes in routes/orders.py call these.
"""

SHIPPING_FEE = 30_000
FREE_SHIPPING_FROM = 500_000


def shipping_fee(subtotal: int) -> int:
    """0 for an empty cart (subtotal 0), free from FREE_SHIPPING_FROM, else SHIPPING_FEE."""
    if subtotal <= 0:
        return 0
    if subtotal >= FREE_SHIPPING_FROM:
        return 0
    return SHIPPING_FEE


def stock_error(name: str, requested: int, available: int) -> str | None:
    """Return the 409 message when a line can't be bought, else None.

    Sold out and over-stock are the same failure: the quantity asked for
    is more than what the shelf holds.
    """
    if requested > available:
        return f"{name} chỉ còn {available} sản phẩm"
    return None


def total_price(subtotal: int) -> int:
    """Total = subtotal + shipping. Kept here so the backend owns the math."""
    return subtotal + shipping_fee(subtotal)


def compute_quote(items: list[dict]) -> dict:
    """Build a Quote from priced lines.

    Each item dict carries: product_id, name, image, unit_price, quantity, stock.
    The caller is responsible for prices taken from the database.
    """
    lines = []
    subtotal = 0
    for item in items:
        quantity = max(0, int(item["quantity"]))
        line_total = item["unit_price"] * quantity
        subtotal += line_total
        lines.append({
            "product_id": item["product_id"],
            "name": item["name"],
            "image": item["image"],
            "unit_price": item["unit_price"],
            "quantity": quantity,
            "line_total": line_total,
            "stock": item["stock"],
        })
    fee = shipping_fee(subtotal)
    return {
        "lines": lines,
        "missing": [],
        "subtotal": subtotal,
        "shipping_fee": fee,
        "total": subtotal + fee,
    }
