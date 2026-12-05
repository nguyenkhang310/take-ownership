# Take Ownership frontend

React + TypeScript + Vite, using the root npm workspace and the existing API proxy.

## Run

From the repository root:

```sh
npm install
npm run dev
npm run test:frontend
npm run build -w frontend
```

`npm run dev` starts both services. A fresh backend database initializes itself.
The frontend calls relative `/api/...` paths and renders image URLs supplied by
`product.image`. Vite proxies `/api` and `/images` to the backend.

## Structure

- `src/api/`: typed HTTP client and query/mutation hooks matching `API_CONTRACT.md`.
- `src/cart/`: persisted product IDs and quantities; server quotes supply every amount.
- `src/components/`: shared storefront/admin layouts and UI components.
- `src/pages/`: catalog, product, cart, checkout, confirmation, lookup and photo credits.
- `src/pages/admin/`: products, product editor, orders and overview.
- `src/chat/`: customer chat, seller console and chat API client.
- `src/lib/`: money formatting, filtering, labels and validation.
- `tests/`: Vitest coverage for currency, cart state, filtering and API errors/payloads.

Store routes and `data-testid` values follow the contract. Additional routes are
`/admin`, `/admin/products/new`, `/admin/products/:id`, `/admin/chat`,
`/tra-cuu-don-hang` and `/ghi-nhan-anh`.

Cart subtotal, shipping, total and line totals come from `POST /api/cart/quote`.
Order creation sends only customer details and product IDs/quantities. Order
confirmation reloads its data from `GET /api/orders/:code`.

Chat runs without a Gemini key using the backend's offline assistant. Set
`GEMINI_API_KEY` in the root `.env` and restart the backend to enable Gemini.
For example, put `GEMINI_API_KEY=your_key_here` in that file, then restart
`npm run dev`. Leave `GEMINI_MODEL` empty to use the default. The chat header
shows whether the last response came from Gemini or the basic catalog assistant.
Keys are never included in the frontend. Customers resume their stored session
and poll new messages every three seconds. Sellers can take over, reply, return
to the assistant and request draft replies from `/admin/chat`.
The round chat bubble and its header can be dragged with a mouse or touch;
its position is saved locally and kept within the viewport. A focused bubble
also moves with the arrow keys.

The UI uses local product photos served by the backend and includes the photo
credits from `seed/images/CREDITS.md`. Be Vietnam Pro fonts are bundled locally, with the SIL Open Font License
in src/assets/fonts/OFL.txt. No design-platform runtime or browser-side product/order database is used.
