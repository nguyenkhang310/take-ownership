import json
from pathlib import Path

import pytest

from backend.app import assistant


@pytest.fixture
def products():
    return json.loads((Path(__file__).resolve().parents[2] / "seed/seed-products.json").read_text())["products"]


def test_unaffordable_laptop_does_not_become_a_phone_or_charger(products):
    result = assistant.customer_reply("laptop dưới 5 triệu", [], products)
    assert result["product_ids"] == []
    assert "chưa có" in result["reply"]


def test_battery_requirement_does_not_override_category(products):
    result = assistant.match_products("laptop pin trên 90%", products)
    assert [p["id"] for p in result] == ["d01"]


def test_budget_followup_remembers_category(products):
    history = [{"role": "customer", "text": "Mình cần laptop"}]
    assert [p["id"] for p in assistant.match_products("dưới 10tr", products, history)] == ["d02"]


def test_followup_remembers_battery_requirement(products):
    history = [{"role": "customer", "text": "laptop pin trên 90%"}]
    assert assistant.match_products("dưới 10tr", products, history) == []


def test_parts_not_suggested_for_daily_use(products):
    assert assistant.match_products("điện thoại dưới 2 triệu để dùng", products) == []
    assert [p["id"] for p in assistant.match_products("điện thoại lấy linh kiện dưới 2 triệu", products)] == ["d06"]


def test_budget_understands_thousands_and_ranges(products):
    assert [p["id"] for p in assistant.match_products("phụ kiện dưới 500k", products)] == ["d09"]
    assert [p["id"] for p in assistant.match_products("laptop từ 5 đến 10 triệu", products)] == ["d02"]


@pytest.mark.parametrize("message", ["xin chào", "cảm ơn", "bảo hành bao lâu"])
def test_conversation_does_not_always_list_random_products(message, products):
    result = assistant.customer_reply(message, [], products)
    assert result["reply"]
    assert result["product_ids"] == []


@pytest.mark.parametrize("ids", [None, "d04", {"d04": True}, [{"id": "d04"}, "nope", "d03", "d04", "d04"]])
def test_gemini_product_ids_are_validated(monkeypatch, products, ids):
    monkeypatch.setattr(assistant, "_ask_gemini_json", lambda *_: {"reply": "Bạn xem iPhone 13 Pro.", "product_ids": ids})
    result = assistant.customer_reply("tìm điện thoại", [], products)
    assert result["source"] == "gemini"
    assert result["product_ids"] == (["d04"] if isinstance(ids, list) else [])
