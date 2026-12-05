# Submission — Take Ownership

## Team
- (your name here)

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
- Cart survives browser refresh (localStorage)
- Checkout validates phone (10 digits starting with 0) and email format
- Sort products by price (asc/desc) and battery (desc)
- Delete product in admin (with confirmation)
- Change order status in admin (Cancelled restores stock)

## What isn't finished
- Order lookup by phone number (page not implemented)
- Admin overview dashboard (revenue, order count, low-stock list)
- One custom extra feature

## Extra setup steps
None. `npm install` runs `uv sync` automatically via postinstall.

## Notes
- Backend: FastAPI + SQLAlchemy Core + SQLite (`data.db`)
- Frontend: React + Vite + TypeScript, no CSS framework
- Tests: 27 backend tests (pytest) + 8 frontend unit tests (Vitest) + 3 e2e tests (Playwright)
