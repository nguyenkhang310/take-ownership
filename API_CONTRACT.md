# API contract: Take Ownership

Chốt lúc 09:55. Muốn đổi gì thì báo cả nhóm trước, rồi sửa file này trong cùng commit với code.

## Chung

- Backend FastAPI chạy ở `http://localhost:8000`. Frontend Vite chạy ở `http://localhost:5173` và **proxy** `/api` và `/images` sang 8000.
- Frontend luôn gọi đường dẫn tương đối: `fetch('/api/products')`, `<img src={p.image}>`.
- JSON dùng `snake_case`.
- **Tiền** là số nguyên VND (`190000`). Frontend tự format thành `190.000 ₫`.
- **Ngày giờ** dùng chuỗi ISO 8601 UTC, ví dụ `"2026-12-05T03:12:45Z"`.
- **Lỗi**:
  - `422` là lỗi validate dữ liệu, dạng mặc định của FastAPI: `{"detail": [{"loc": ["body","customer","phone"], "msg": "...", "type": "..."}]}`. Frontend lấy phần tử cuối của `loc` làm tên field để hiện lỗi dưới ô nhập.
  - `404`, `409` và `400` là lỗi nghiệp vụ: `{"detail": "Thông báo ngắn, đọc được"}`.

## Kiểu dữ liệu

```ts
type CategorySlug = 'laptop' | 'dien-thoai' | 'may-tinh-bang' | 'phu-kien'
type Grade = 'A' | 'B' | 'C' | 'Parts'
type OrderStatus = 'New' | 'Shipping' | 'Completed' | 'Cancelled'

interface Product {
  id: string               // "d01"... sản phẩm mới do backend tạo: "d11", "d12"...
  name: string
  category: CategorySlug
  grade: Grade
  battery: number | null   // 0..100; luôn null với 'phu-kien'
  price: number            // VND
  stock: number            // >= 0; 0 = Sold out
  description: string
  image: string | null     // URL dùng thẳng được: "/images/macbook-air-m1.jpg" hoặc null
}

// Body của POST và PUT /api/products: giống Product nhưng không có id
type ProductInput = Omit<Product, 'id'>

interface CartItem { product_id: string; quantity: number }

interface QuoteLine {
  product_id: string
  name: string
  image: string | null
  unit_price: number
  quantity: number
  line_total: number
  stock: number            // để frontend giới hạn ô chọn số lượng
}
interface Quote {
  lines: QuoteLine[]
  missing: string[]        // product_id không còn tồn tại (đã bị xoá)
  subtotal: number
  shipping_fee: number     // 0 nếu subtotal >= 500000, ngược lại 30000; giỏ rỗng thì 0
  total: number            // subtotal + shipping_fee
}

interface Customer { name: string; phone: string; email: string; address: string }

interface OrderLine {
  product_id: string
  name: string             // tên lúc đặt hàng
  unit_price: number
  quantity: number
  line_total: number
}
interface Order {
  code: string             // "TO-0001", "TO-0002"...
  customer: Customer
  lines: OrderLine[]
  subtotal: number
  shipping_fee: number
  total: number
  status: OrderStatus      // đơn mới: 'New'
  created_at: string
}
```

## Endpoints

### Meta

| Method | Path | Trả về |
|---|---|---|
| GET | `/api/health` | `{"ok": true}` |
| GET | `/api/meta` | `{ categories: [{slug, name}], grades: [{code, name}], statuses: OrderStatus[], shipping: {fee: 30000, free_from: 500000} }`. `name` lấy nguyên từ seed (tiếng Việt). Màu badge grade do frontend tự quyết. |
| GET | `/api/images` | `string[]`: danh sách ảnh có sẵn, ví dụ `["/images/airpods-pro.jpg", ...]`, dùng cho dropdown chọn ảnh ở admin |
| GET | `/images/{file}` | File ảnh, lấy từ `seed/images/` |

### Products

| Method | Path | Ghi chú |
|---|---|---|
| GET | `/api/products` | Query, tất cả không bắt buộc: `q` (tìm trong tên, không phân biệt hoa thường), `category`, `grade`, `sort` = `price_asc` \| `price_desc` \| `battery_asc` \| `battery_desc`. Mặc định sắp theo `id`. Trả về `Product[]` |
| GET | `/api/products/{id}` | `Product`, hoặc `404` |
| POST | `/api/products` | Body `ProductInput`, trả `201` kèm `Product` |
| PUT | `/api/products/{id}` | Body `ProductInput` (thay toàn bộ), trả `Product`, hoặc `404` |
| DELETE | `/api/products/{id}` | Trả `204`, hoặc `404`. Phần Extra: frontend phải hỏi xác nhận trước khi gọi |

Validate `ProductInput` (sai thì trả `422`):
- `name` không được rỗng.
- `price` từ 0 trở lên, `stock` từ 0 trở lên, đều là số nguyên.
- `battery` là số nguyên 0..100, **bắt buộc** với laptop, điện thoại và tablet. **Phải là `null`** với `phu-kien`.
- `image` là `null` hoặc một giá trị có trong `/api/images`.

### Cart quote

Cart chỉ được lưu ở frontend (state, Extra thêm localStorage). Muốn hiện giá thì gọi quote, để backend là nơi duy nhất tính tiền.

| Method | Path | Ghi chú |
|---|---|---|
| POST | `/api/cart/quote` | Body `{ items: CartItem[] }`, trả `Quote`. Không lỗi khi số lượng vượt kho: frontend dựa vào `stock` để cảnh báo và chặn |

### Orders

| Method | Path | Ghi chú |
|---|---|---|
| POST | `/api/orders` | Body `{ customer: Customer, items: CartItem[] }`, trả `201` kèm `Order`, đồng thời **trừ kho** |
| GET | `/api/orders` | `Order[]`, **mới nhất trước**. Query `phone` (Extra: tra đơn theo SĐT) |
| GET | `/api/orders/{code}` | `Order`, hoặc `404`. Trang xác nhận dùng endpoint này để vẫn hiện được sau khi refresh |
| PATCH | `/api/orders/{code}` | Body `{ status: OrderStatus }`, trả `Order` (Extra). Chuyển sang `Cancelled` thì **cộng lại kho**. Đơn đã `Cancelled` thì không đổi được nữa: trả `409` |

Lỗi khi gọi `POST /api/orders`:
- `422`: một trong 4 field của customer rỗng hoặc chỉ có khoảng trắng. Extra: `phone` không đúng `^0\d{9}$`, hoặc `email` không đúng dạng `name@domain.com`.
- `400`: `items` rỗng, hoặc có `quantity < 1`.
- `404`: có `product_id` không tồn tại.
- `409`: hết hàng hoặc vượt tồn kho, ví dụ `{"detail": "Dell XPS 13 chỉ còn 0 sản phẩm"}`. Khi có lỗi thì **không tạo đơn và không trừ kho**.

### Admin overview (Extra)

| Method | Path | Trả về |
|---|---|---|
| GET | `/api/admin/overview` | `{ revenue: number, order_count: number, low_stock: Product[] }`. `revenue` là tổng `total` của các đơn khác Cancelled (có tính ship). `low_stock` là sản phẩm có `stock <= 3`, kể cả hết hàng |

## Dữ liệu mẫu để frontend mock trước khi có backend

```json
{ "id": "d01", "name": "MacBook Air M1", "category": "laptop", "grade": "A", "battery": 92,
  "price": 14900000, "stock": 4, "description": "8 GB RAM, 256 GB SSD, màu bạc. Gần như không có vết xước.",
  "image": "/images/macbook-air-m1.jpg" }
```

Sản phẩm hết hàng trong seed: `d03` và `d08`. Phụ kiện có `battery: null`: `d09` và `d10`.

## Frontend: routes và data-testid (test e2e dùng)

Test e2e (`e2e/place-order.spec.ts`) bám theo những cái này. Khang giữ đúng tên. Muốn đổi thì báo lead.

| Route | Trang |
|---|---|
| `/` | Home |
| `/products/:id` | Product |
| `/cart` | Cart |
| `/checkout` | Checkout |
| `/orders/:code` | Confirmation |
| `/admin/products` | AdminProducts |
| `/admin/orders` | AdminOrders |

| data-testid | Ở đâu | Là gì |
|---|---|---|
| `product-card` | Home | Mỗi thẻ sản phẩm, là link sang `/products/:id` |
| `cart-count` | Header | Chỉ chứa con số tổng số món |
| `qty-input` | Product | `<input type="number">` chọn số lượng |
| `add-to-cart` | Product | Nút thêm vào giỏ |
| `cart-line` | Cart | Mỗi dòng trong giỏ |
| `line-qty` | Cart, trong `cart-line` | `<input type="number">` sửa số lượng |
| `cart-subtotal`, `cart-shipping`, `cart-total` | Cart | Số tiền đã format |
| `checkout-link` | Cart | Link hoặc nút sang `/checkout` |
| input `name="name"`, `name="phone"`, `name="email"`, `name="address"` | Checkout | 4 ô thông tin khách |
| `place-order` | Checkout | Nút đặt hàng |
| `order-code` | Confirmation | Chỉ chứa mã đơn, ví dụ `TO-0001` |
| `order-total` | Confirmation | Tổng tiền đã format |

## Chat và trợ lý AI (Extra tự chọn, lead làm)

Trợ lý dùng Gemini khi có `GEMINI_API_KEY` trong file `.env`. Khi không có key hoặc mất mạng, trợ lý tự chuyển sang gợi ý offline (lọc theo tên máy, loại, ngân sách), nên app vẫn chạy không cần internet. Giao diện tạm nằm ở `frontend/src/chat/`: `ChatWidget` cho khách, `AdminChat` cho người bán.

```ts
interface ChatMessage { id: number; role: 'customer' | 'assistant' | 'seller'; text: string; products: Product[]; created_at: string }
interface ChatSession { id: string; customer_name: string | null; mode: 'ai' | 'human'; needs_human: boolean; created_at: string; updated_at: string }
interface ChatState { session: ChatSession; messages: ChatMessage[] }
```

| Method | Path | Ghi chú |
|---|---|---|
| GET | `/api/chat/status` | `{gemini: boolean}` |
| POST | `/api/chat/sessions` | Body `{customer_name?}`, trả `201` kèm `ChatState` (có lời chào). Lưu `session.id` ở localStorage |
| GET | `/api/chat/sessions/{id}?after=<msgId>` | `ChatState`, chỉ gồm tin có id lớn hơn `after`. Khách poll mỗi 3 giây |
| POST | `/api/chat/sessions/{id}/messages` | Body `{text}` (1..1000 ký tự), trả `ChatState` gồm tin mới (của khách, và trả lời của AI nếu `mode = 'ai'`) |
| GET | `/api/admin/chat/sessions` | `ChatSession[]` kèm `last_message`, hoạt động gần nhất trước |
| GET | `/api/admin/chat/sessions/{id}?after=` | Giống endpoint của khách |
| POST | `/api/admin/chat/sessions/{id}/mode` | Body `{mode: 'human' \| 'ai'}`. `human` nghĩa là người bán tiếp quản, AI im lặng |
| POST | `/api/admin/chat/sessions/{id}/messages` | Body `{text}`. Người bán trả lời, tự chuyển cuộc chat sang `human` |
| POST | `/api/admin/chat/sessions/{id}/draft` | `{reply, products, source}`: AI gợi ý câu trả lời cho người bán, không tự gửi |
| POST | `/api/admin/assistant` | Body `{question}`, trả `{reply, facts, source}`: hỏi về doanh thu, đơn, hàng sắp hết, chat đang chờ |
