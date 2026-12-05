# Execution Plan — Take Ownership Web Shop

## Analysis Summary

- **Risk Level**: Low — stack cố định, yêu cầu rõ ràng, single-unit greenfield
- **Approach**: 1 unit duy nhất, build tuần tự: skeleton → backend → frontend → tests
- **Skipped stages**: User Stories, Solution Design, Work Breakdown, NFR, Infrastructure Design (stack đã cố định trong docs/)

## Workflow

```
DEFINE:  Workspace Scan [DONE] → Requirements Analysis [DONE] → Delivery Planning [DONE]
DELIVER: Implementation [EXECUTE] → Build & Verify [EXECUTE]
```

## Phases to Execute

### DEFINE PHASE
- [x] Workspace Scan — COMPLETED
- [x] Requirements Analysis — COMPLETED
- [x] Delivery Planning — COMPLETED (this document)
- [ ] User Stories — SKIP (không cần, yêu cầu đã rõ)
- [ ] Solution Design — SKIP (stack cố định)
- [ ] Work Breakdown — SKIP (1 unit)

### DELIVER PHASE
- [ ] Functional Design — SKIP (data model đơn giản, đủ rõ)
- [ ] Non-Functional Requirements — SKIP (stack cố định trong docs/TECH_STACK.md)
- [ ] Non-Functional Requirements Design — SKIP
- [ ] Infrastructure Design — SKIP (local only)
- [ ] Implementation — EXECUTE (1 unit, nhiều bước tuần tự)
- [ ] Build and Verify — EXECUTE

## Implementation Order (1 Unit)

### Milestone 1 — Project Skeleton (backend + frontend wired up)
- package.json root với 4 scripts: dev, seed, test, postinstall
- pyproject.toml + uv.lock
- FastAPI app scaffold (main.py, db.py)
- React + Vite scaffold với TypeScript
- `npm run dev` chạy được

### Milestone 2 — Backend Core
- Models: Product, Order, OrderItem (SQLAlchemy Core)
- seed.py load seed-products.json
- Routes: GET /products, GET /products/{id}, POST /orders, GET /orders
- Shipping rules + stock rules (backend logic)
- pytest: test shipping, test stock

### Milestone 3 — Frontend Store
- Home page: grid, search, filter by category/grade
- Product Detail page: gallery, quantity picker, add to cart
- Cart: header count, change qty, remove, subtotal/ship/total
- Checkout + Confirmation
- api.ts (fetch wrapper)

### Milestone 4 — Admin + Tests
- Admin Products: table, add, edit
- Admin Orders: table (newest first), status
- Vitest: shipping calc, money format
- Playwright e2e: đặt hàng end-to-end

## Success Criteria Mapping
1. `npm run dev` → home page 10 sản phẩm ✓
2. Search + filter ✓
3. Cart → checkout → confirmation → stock giảm → hiện admin ✓
4. Ship + total đúng, sold-out blocked ✓
5. Admin add/edit product ✓
6. Data survive restart, seed works ✓
7. `npm test` passes ✓
8. Brand colors/fonts ✓
