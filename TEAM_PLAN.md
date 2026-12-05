# Phân công nhóm

Giờ thi 09:55–11:25. Push lần cuối trước 11:22. API xem trong [API_CONTRACT.md](API_CONTRACT.md).

## Ai làm gì

Mỗi người chỉ sửa **file mình sở hữu**, để gần như không có conflict.

| Người | Việc | Sở hữu file |
|---|---|---|
| **Lead (Khang + Claude)** | Khung dự án (4 lệnh npm, uv, Vite, proxy), `main.py` có sẵn router rỗng. **Thêm toàn bộ dependency ngay từ đầu.** `conftest.py` dùng DB tạm, test e2e Playwright, review và ghép code, đối chiếu 8 success criteria, AgentWorks, `SUBMISSION.md` | `package.json`, `package-lock.json`, `pyproject.toml`, `uv.lock`, `backend/app/main.py`, `backend/tests/conftest.py`, `e2e/`, `playwright.config.ts`, `agentworks-docs/`, `.kiro/`, `SUBMISSION.md`, `API_CONTRACT.md`, `TEAM_PLAN.md` |
| **Thạch (BE-1): dữ liệu và sản phẩm** | Bảng SQLAlchemy Core `products`, `orders`, `order_lines`. Đường dẫn DB lấy từ biến môi trường `TO_DB_PATH`. DB rỗng thì tự seed. `npm run seed` reset dữ liệu và xoá hết đơn. Làm `/api/meta`, `/api/images`, static `/images`, CRUD products (tìm kiếm, lọc, sort, validate pin theo category), viết pytest cho products | `backend/app/db.py`, `backend/seed.py`, `backend/app/routes/products.py`, `backend/app/routes/meta.py`, `backend/tests/test_products.py` |
| **Đức (BE-2): quy tắc và đơn hàng** | `rules.py`: `shipping_fee()`, `quote()`, kiểm tra kho và trừ kho trong **một transaction**. Làm `/api/cart/quote`, `POST/GET /api/orders`, `GET /api/orders/{code}`. Extras: PATCH đổi status (huỷ đơn thì cộng lại kho), tra đơn theo `phone`, trang overview. Viết **pytest cho ship và kho** | `backend/app/rules.py`, `backend/app/routes/orders.py`, `backend/app/routes/admin.py`, `backend/tests/test_rules.py`, `backend/tests/test_orders.py` |
| **FE** | Toàn bộ `frontend/src/`: các trang Home, Product, Cart, Checkout, Confirmation, AdminProducts, AdminOrders; các component Header (hiện số món trong giỏ), GradeBadge, BatteryBar, Money. Viết test Vitest | `frontend/src/`, `frontend/tests/` |

## Test bắt buộc (Đức)

- **Phí ship**: subtotal 499.999 thì ship 30.000. Subtotal đúng 500.000 thì free. Giỏ rỗng thì ship 0.
- **Tồn kho**:
  - Mua d03 (hết hàng) thì trả 409.
  - Mua d04 với số lượng 4 (chỉ còn 3) thì trả 409, kho giữ nguyên.
  - Mua hợp lệ thì kho giảm đúng số lượng đã mua.
  - Huỷ đơn thì kho được cộng lại.
- **Checkout**: thiếu một field thì trả 422 và không tạo đơn.

## Mốc thời gian

| Giờ | Lead | BE-1 / BE-2 / FE |
|---|---|---|
| 09:55–10:08 | Chạy Kiro/AgentWorks (Lean, tắt addon). Dựng khung dự án rồi push | Đọc contract. **Đợi khung dự án rồi mới code** |
| 10:08–10:40 | conftest, khung e2e, review | BE-1: db/seed/products. BE-2: rules/quote/orders. FE: phần store, dùng mock |
| 10:40–11:00 | Ghép FE với BE, chạy `npm test` | Sửa bug. Extras theo thứ tự: sort, giỏ hàng lưu localStorage, validate SĐT/email, đổi status |
| 11:00–11:15 | Đối chiếu success criteria, viết `audit.md` | Sửa theo danh sách lỗi lead gửi |
| 11:15–11:22 | Viết `SUBMISSION.md`, push lần cuối | **Push lần cuối trước 11:18** |

## Luật git

- Commit nhỏ, thông điệp rõ ràng, ví dụ `Build: products API`. Không squash.
- Trước khi push luôn chạy `git pull --rebase origin main`. Gặp conflict thì báo lead, đừng tự xoá code của người khác.
- **Chỉ lead được chạy `uv add` và cài npm ở thư mục gốc.** FE cài gói bằng `npm i -w frontend <pkg>`. Cần thêm gói Python thì nhắn lead.
- Không sửa `docs/` và `seed/`.
- Đức và Thạch code bằng Kiro (agent mode), dán phần việc trong file này kèm API_CONTRACT.md vào chat của Kiro. Lead dùng Claude Code để review toàn bộ backend, soát bảo mật và chạy test.
- Chạy Python bằng `uv run ...`, không gọi `python` trực tiếp.
