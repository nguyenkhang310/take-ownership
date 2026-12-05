# Requirements: Take Ownership web shop

Detail level: Lean. Source of truth: `docs/requirements.md`, `docs/TECH_STACK.md`, `docs/BRAND.md`. Interface: `API_CONTRACT.md`. Ownership: `TEAM_PLAN.md`.

## Intent check
- **User request**: Build the Take Ownership web shop (store and admin) for refurbished devices, in a team of four, within 90 minutes (09:55 to 11:25, 5 Dec 2026).
- **Request type**: New project on a fresh scaffold.
- **Scope estimate**: System-wide (backend, frontend, tests).
- **Complexity estimate**: Moderate. Clear rules, but a hard time limit and four people working in parallel.

## Functional requirements

### Store
- **FR-1 Home**: grid of products with photo, name, price, grade badge and battery as a number. Name search ignores case. Filter by category and by grade. Sold-out devices show "Sold out".
- **FR-2 Product page**: photo, description, price, grade with its meaning, battery bar, stock, quantity picker limited to stock, add to cart.
- **FR-3 Cart**: header always shows the number of units in the cart. Change quantity, remove a line, see subtotal, shipping and total from `POST /api/cart/quote`.
- **FR-4 Checkout**: name, phone, email and address are all required. An empty field shows an error and no order is created. No online payment.
- **FR-5 Confirmation**: shows the order code and total, and loads from `GET /api/orders/{code}`.

### Admin
- **FR-6 Products**: table with grade and battery. Add and edit products. Photo is empty or one of the images in `seed/images/`.
- **FR-7 Orders**: table, newest first, with code, customer, total and status.

### Business rules (backend, `backend/app/rules.py`)
- **BR-1 Grade**: A (Like new), B (Light wear), C (Visible wear), Parts (For parts). Each grade has its own badge color.
- **BR-2 Battery**: integer 0 to 100, required for laptop, phone and tablet. Accessories have none (`null`).
- **BR-3 Money**: integer VND. The frontend formats it as `190.000 ₫`.
- **BR-4 Shipping**: free from a subtotal of 500.000 ₫, otherwise 30.000 ₫. Total = subtotal + shipping.
- **BR-5 Stock**: sold-out items and quantities above stock are refused (409). Placing an order lowers stock in the same transaction. A refused order changes nothing.
- **BR-6 Order**: a new order has status New. Statuses are New, Shipping, Completed, Cancelled. Prices come from the database, never from the client.

### Data
- **DR-1**: one SQLite file through SQLAlchemy Core, no raw SQL. Tables: `products`, `orders`, `order_lines`.
- **DR-2**: a new database loads the 10 devices from `seed/seed-products.json` as they are. `npm run seed` resets to them and deletes every order.
- **DR-3**: data survives a refresh and a restart. Tests use their own database (`TO_DB_PATH`).

### Extras (after the required part, in this order)
1. Sort by price or battery.
2. Cart survives a browser refresh (localStorage).
3. Phone (`^0\d{9}$`) and email validation at checkout.
4. Change order status in admin. Cancelled puts items back in stock.
5. Delete a product, with confirmation.
6. Order lookup by phone.
7. Admin overview: revenue of orders not cancelled (shipping included), order count, devices with stock ≤ 3.

## Non-functional requirements
- **NFR-1 Stack**: React + Vite + TypeScript in `frontend/`. FastAPI + Python 3.12 + uv in `backend/`. Commands `npm install`, `npm run dev`, `npm run seed`, `npm test` from the repo root.
- **NFR-2 Offline**: runs locally with no internet, apart from Google Fonts.
- **NFR-3 Tests**: Vitest (frontend), pytest with tests for shipping and stock (backend), one Playwright test that places an order in installed Chrome. `npm test` fails if any test fails.
- **NFR-4 Quality**: no errors in the browser console. Input validated with Pydantic.
- **NFR-5 Brand**: Instrument Sans, Instrument Serif, JetBrains Mono. Sea Green `#06D6A0` primary, Midnight `#073B4C` ink, page `#F0F4F5`, white rounded panels with no outline. Short labels, no exclamation marks.
- **NFR-6 Out of scope**: sign-in, online payment, discount codes, image upload, email, dark mode, phone layout, deployment.

## Answers folded in
From `requirement-verification-questions.md`: Lean detail. Required features first, with success criteria 1, 3, 4 and 5 first if time runs short. One unit of work split by file ownership. API fixed in `API_CONTRACT.md`. Security and property-testing addons off.

## Summary
A two-part shop (store and admin) on FastAPI + SQLite + React. The backend owns prices, shipping and stock. The 8 success criteria in `docs/requirements.md` are the acceptance tests, checked in Build and Verify.
