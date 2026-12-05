def test_health(client):
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.json() == {"ok": True}


def test_serves_seed_images(client):
    res = client.get("/images/macbook-air-m1.jpg")
    assert res.status_code == 200
    assert res.headers["content-type"] == "image/jpeg"
