# Submission: Take Ownership

## Team members

| Full name | Role |
|---|---|
| Nguyễn Trung Khang | Lead: scaffold, API contract, chat assistant, integration, review and testing |
| Trần Công Thạch | Backend 1: database, seed, products API, metadata |
| Huỳnh Cao Trung Đức | Backend 2: shipping and stock rules, cart quote, orders, admin overview |
| Khang (frontend) | Frontend: store and admin pages |

## App URL

http://localhost:5173 after `npm run dev` (API on http://localhost:8000).

## Extras done

- Order status changes (New, Shipping, Completed, Cancelled); cancelling puts the stock back.
- Phone and email validation at checkout (`^0\d{9}$`, `name@domain.com`).
- Order lookup by phone number (`GET /api/orders?phone=`).
- Admin overview: revenue, order count, low-stock list (stock ≤ 3).
- Stock safety: repeated cart lines of one product are merged before the stock check, and the stock update itself refuses to go below zero, so an order never oversells.
- Custom extra, **AI shop assistant and live chat** (API in API_CONTRACT.md, section "Chat và trợ lý AI"):
  - Customers chat with an assistant that recommends only real, in-stock products from the catalog.
  - The seller sees every conversation, can take one over (the AI goes quiet), reply by hand, and ask for a drafted reply.
  - A seller assistant answers questions about revenue, orders, low stock and waiting chats.
  - Uses Google Gemini when a key is set. Without a key or without internet it falls back to offline matching by device name, category and budget, so the app still runs fully offline.

## Not finished

- The frontend pages are being built by the frontend member; at the time of this commit the store and admin pages are not yet on `main`, so the Playwright e2e test (`e2e/place-order.spec.ts`) cannot pass yet.
- The chat UI in `frontend/src/chat/` is a quick placeholder and is not yet mounted in the app.
- Order codes come from the order count; two orders placed at the exact same moment could collide (the second one would fail and need a retry).

## Extra setup steps

- None required. `npm install`, `npm run seed`, `npm run dev`, `npm test` work as described in SETUP.md. The backend also creates and seeds the database on first start.
- Optional, for the AI assistant: copy `.env.example` to `.env` and set `GEMINI_API_KEY` (free key from https://aistudio.google.com/apikey). `GEMINI_MODEL` is optional, default `gemini-3.5-flash`. Never commit `.env`.
