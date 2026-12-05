"""Chat assistant, live chat control and seller assistant (offline fallback, no Gemini)."""


def start(client):
    res = client.post("/api/chat/sessions", json={})
    assert res.status_code == 201
    return res.json()


def say(client, sid, text):
    res = client.post(f"/api/chat/sessions/{sid}/messages", json={"text": text})
    assert res.status_code == 200
    return res.json()


def test_status_reports_no_gemini_in_tests(client):
    assert client.get("/api/chat/status").json() == {"gemini": False}


def test_new_session_has_a_greeting(client):
    data = start(client)
    assert data["session"]["mode"] == "ai"
    assert [m["role"] for m in data["messages"]] == ["assistant"]


def test_assistant_suggests_matching_products(client):
    sid = start(client)["session"]["id"]
    data = say(client, sid, "Mình cần mua iPhone")
    roles = [m["role"] for m in data["messages"]]
    assert roles == ["customer", "assistant"]
    ids = [p["id"] for p in data["messages"][1]["products"]]
    assert ids == ["d04"]


def test_assistant_respects_budget_and_skips_sold_out(client):
    sid = start(client)["session"]["id"]
    data = say(client, sid, "laptop dưới 10 triệu")
    products = data["messages"][-1]["products"]
    assert products, "expected at least one laptop"
    for p in products:
        assert p["category"] == "laptop"
        assert p["price"] <= 10_000_000
        assert p["stock"] > 0  # Dell XPS 13 (d03) is sold out


def test_asking_for_a_person_flags_the_seller(client):
    sid = start(client)["session"]["id"]
    data = say(client, sid, "cho mình gặp nhân viên")
    assert data["session"]["needs_human"] is True
    listed = client.get("/api/admin/chat/sessions").json()
    assert listed[0]["id"] == sid and listed[0]["needs_human"] is True


def test_takeover_silences_the_assistant(client):
    sid = start(client)["session"]["id"]
    res = client.post(f"/api/admin/chat/sessions/{sid}/mode", json={"mode": "human"})
    assert res.json()["session"]["mode"] == "human"

    data = say(client, sid, "còn iPad không")
    assert [m["role"] for m in data["messages"]] == ["customer"]  # no AI answer

    res = client.post(f"/api/admin/chat/sessions/{sid}/messages", json={"text": "Còn 5 máy ạ"})
    assert res.json()["messages"][-1]["role"] == "seller"

    # The customer sees the seller's reply when polling.
    polled = client.get(f"/api/chat/sessions/{sid}").json()["messages"]
    assert polled[-1] == {**polled[-1], "role": "seller", "text": "Còn 5 máy ạ"}

    # Hand back to the assistant: it answers again.
    client.post(f"/api/admin/chat/sessions/{sid}/mode", json={"mode": "ai"})
    assert say(client, sid, "iPad")["messages"][-1]["role"] == "assistant"


def test_poll_returns_only_new_messages(client):
    data = start(client)
    sid, last_id = data["session"]["id"], data["messages"][-1]["id"]
    say(client, sid, "phụ kiện")
    new = client.get(f"/api/chat/sessions/{sid}", params={"after": last_id}).json()["messages"]
    assert [m["role"] for m in new] == ["customer", "assistant"]


def test_draft_reply_for_seller(client):
    sid = start(client)["session"]["id"]
    say(client, sid, "tai nghe")
    draft = client.post(f"/api/admin/chat/sessions/{sid}/draft").json()
    assert draft["source"] == "fallback"
    assert "AirPods" in draft["reply"]


def test_seller_assistant_reports_shop_figures(client):
    res = client.post("/api/admin/assistant", json={"question": "Tình hình shop hôm nay"})
    data = res.json()
    assert data["facts"]["order_count"] == 0
    low = {p["id"] for p in data["facts"]["low_stock"]}
    assert {"d03", "d04", "d06", "d08"} <= low


def test_unknown_session_is_404(client):
    assert client.get("/api/chat/sessions/nope").status_code == 404


def test_blank_message_is_422(client):
    sid = start(client)["session"]["id"]
    res = client.post(f"/api/chat/sessions/{sid}/messages", json={"text": "   "})
    assert res.status_code == 422
