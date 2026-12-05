"""Deterministic product constraints and conversational hints for offline chat."""
import re
import unicodedata

CATEGORIES = {
    "laptop": ("laptop", "may tinh xach tay", "macbook", "thinkpad", "notebook"),
    "dien-thoai": ("dien thoai", "phone", "iphone", "smartphone", "pixel", "fairphone"),
    "may-tinh-bang": ("may tinh bang", "tablet", "ipad", "tab"),
    "phu-kien": ("phu kien", "sac", "cu sac", "tai nghe", "airpods", "accessory"),
}
BRANDS = ("iphone", "macbook", "thinkpad", "lenovo", "dell", "pixel", "google", "fairphone", "ipad", "samsung", "airpods")


def plain(text):
    text = text.lower().replace("đ", "d")
    return "".join(c for c in unicodedata.normalize("NFD", text) if unicodedata.category(c) != "Mn")


def contains(text, phrase):
    return bool(re.search(r"(?<!\w)" + re.escape(phrase) + r"(?!\w)", text))


def categories(text):
    return {category for category, words in CATEGORIES.items() if any(contains(text, word) for word in words)}


def budget(text):
    amount = re.search(r"(\d+(?:[.,]\d+)?)\s*(trieu|tr\b|m\b|nghin|ngan|k\b)", text)
    if amount:
        multiplier = 1000 if amount[2] in ("nghin", "ngan", "k") else 1_000_000
        return int(float(amount[1].replace(",", ".")) * multiplier)
    amount = re.search(r"\d{1,3}(?:[.,]\d{3})+", text)
    if amount:
        return int(re.sub(r"[.,]", "", amount[0]))
    amount = re.search(r"\b\d{5,9}\b", text)
    return int(amount[0]) if amount else None


def contextual_text(message, history):
    """Carry constraints into short follow-ups, but allow a new category or budget."""
    text = plain(message)
    previous = [plain(m["text"]) for m in history[-10:] if m["role"] == "customer"]
    new_category = bool(categories(text))
    for old in reversed(previous):
        if not categories(text) and categories(old):
            text += " " + " ".join(word for words in CATEGORIES.values() for word in words if contains(old, word))
            break
    if budget(text) is None:
        for old in reversed(previous):
            if budget(old) is not None:
                text += " duoi " + str(budget(old))
                break
    if not new_category and not re.search(r"pin\s*(?:tren|tu|it nhat|>=|hon)?\s*\d", text):
        for old in reversed(previous):
            battery = re.search(r"pin\s*(?:tren|tu|it nhat|>=|hon)?\s*\d{1,3}\s*%?", old)
            if battery:
                text += " " + battery[0]
                break
    return text


def find_products(message, products, history=None):
    text = contextual_text(message, history or [])
    cats = categories(text)
    ceiling = budget(text)
    interval = re.search(r"tu\s*(\d+(?:[.,]\d+)?)\s*(?:trieu|tr)?\s*(?:den|-)\s*(\d+(?:[.,]\d+)?)\s*(trieu|tr|m)\b", text)
    floor = None
    if interval:
        floor = int(float(interval[1].replace(",", ".")) * 1_000_000)
        ceiling = int(float(interval[2].replace(",", ".")) * 1_000_000)
    battery = re.search(r"pin\s*(?:tren|tu|it nhat|>=|hon)?\s*(\d{1,3})\s*%?", text)
    grade = None
    for code, label in (("A", "nhu moi"), ("B", "tray nhe"), ("C", "tray ro"), ("Parts", "lay linh kien")):
        if contains(text, label) or re.search(r"(?:grade|loai|hang)\s+" + code.lower() + r"\b", text):
            grade = code
    brands = [word for word in BRANDS if contains(text, word)]
    tokens = set(re.findall(r"[a-z0-9]+", plain(message))) - {"minh", "muon", "mua", "cho", "may", "cua", "con", "nao", "shop", "duoi", "trieu", "tren", "duoc", "khong", "can", "nhat", "loai", "phu", "kien", "ngan", "nghin"}
    scored = []
    for product in products:
        if product["stock"] <= 0:
            continue
        if cats and product["category"] not in cats:
            continue
        if ceiling is not None and product["price"] > ceiling:
            continue
        if floor is not None and product["price"] < floor:
            continue
        if battery and (product["battery"] is None or product["battery"] < int(battery[1])):
            continue
        if grade and product["grade"] != grade:
            continue
        if product["grade"] == "Parts" and grade != "Parts" and "linh kien" not in text:
            continue
        name = plain(product["name"])
        if brands and not any(contains(name, word) for word in brands):
            continue
        hits = sum(1 for token in tokens if len(token) >= 2 and contains(name, token))
        scored.append((hits, product))
    if any(score > 0 for score, _ in scored):
        scored = [(score, product) for score, product in scored if score > 0]
    cheap = any(phrase in text for phrase in ("re nhat", "gia thap", "tiet kiem"))
    scored.sort(key=lambda row: (-row[0], row[1]["price"] if cheap else 0,
        {"A": 0, "B": 1, "C": 2, "Parts": 3}[row[1]["grade"]], -(row[1]["battery"] or 0), row[1]["price"]))
    return [product for _, product in scored[:3]]


def short_answer(message):
    text = plain(message).strip(" .!?")
    if any(contains(text, phrase) for phrase in ("cam on", "thanks", "thank you")):
        return "Rất vui được hỗ trợ bạn. Nếu cần xem thêm tình trạng hoặc pin của máy, bạn cứ hỏi."
    if text in ("hi", "hello", "chao", "xin chao", "alo", "shop oi", "ban oi"):
        return "Chào bạn, bạn đang tìm điện thoại, laptop hay máy tính bảng? Cho mình biết ngân sách để chọn đúng máy."
    if any(phrase in text for phrase in ("ban la ai", "ban lam duoc gi")):
        return "Mình hỗ trợ chọn máy từ hàng đang có của Take Ownership, so sánh giá, ngoại hình và pin. Bạn đang cần máy cho công việc gì?"
    if any(phrase in text for phrase in ("bao hanh", "doi tra", "tra gop")):
        return "Mình chưa có thông tin đã xác nhận về chính sách này. Bạn có thể chọn Gặp người bán để được giải đáp chính xác trước khi mua."
    if ("grade" in text or "tinh trang" in text) and any(word in text for word in ("nghia", "la gi", "phan loai")):
        return "A là như mới, B trầy nhẹ, C trầy rõ. Parts là máy hỏng bộ phận, chỉ phù hợp để lấy linh kiện. Phần trăm pin là sức khỏe pin hiện tại."
    if any(phrase in text for phrase in ("phi ship", "phi giao", "van chuyen", "mien phi ship")):
        from backend.app.rules import FREE_SHIPPING_FROM, SHIPPING_FEE
        fmt = lambda n: f"{n:,}".replace(",", ".") + " ₫"
        return f"Đơn từ {fmt(FREE_SHIPPING_FROM)} được miễn phí giao hàng, thấp hơn thu {fmt(SHIPPING_FEE)}. Phí chính xác được hiển thị ở giỏ hàng."
    return None
