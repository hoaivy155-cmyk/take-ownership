# Submission — Take Ownership

## Team
- Do Hoai Vy 

## URL
http://localhost:5173

## How to run
```bash
npm install
npm run seed
npm run dev
```
Then open http://localhost:5173

## Extras built
- Sort products by price (asc/desc) and battery (desc)
- Cart survives browser refresh (localStorage)
- Checkout validates phone (10 digits starting with 0) and email format
- Delete product in admin (with confirmation dialog)
- Change order status in admin; Cancelled restores stock
- Order lookup by phone number (/orders)
- Admin overview: revenue, order count, low-stock list (/admin)

## Custom extra feature
**Recently Viewed** — lưu 5 sản phẩm vừa xem gần nhất vào localStorage, hiển thị ở cuối Home page khi không có filter đang hoạt động. Tồn tại sau khi refresh.

## What isn't finished
- Authentication / authorization (not required by spec)

## Extra setup steps
None. `npm install` runs `uv sync` automatically via postinstall hook.

## Test results
- pytest: 27/27 passed
- Vitest: 8/8 passed
- Playwright e2e: 3/3 passed
