# Requirements — Giai đoạn 3: Authentication & Authorization

## Intent Check
- **Loại**: Enhancement — nâng cấp hệ thống hiện có
- **Scope**: System-wide (backend + frontend)
- **Complexity**: Moderate-High — JWT, bcrypt, role-based routing, không phá vỡ luồng hiện tại

---

## Functional Requirements

### FR-AUTH-01: User accounts
- Bảng `users`: id, email, password_hash, role (customer | admin), name, created_at
- Role mặc định khi đăng ký: `customer`
- Admin account tạo thủ công qua seed hoặc CLI, không tạo được qua giao diện đăng ký

### FR-AUTH-02: Customer auth
- Đăng ký: email, password, name → tạo tài khoản customer
- Đăng nhập: email + password → trả JWT
- Đăng xuất: xóa token khỏi localStorage

### FR-AUTH-03: Admin auth
- Đăng nhập riêng qua `/admin/login`
- Backend kiểm tra role = admin khi truy cập admin routes
- Frontend ẩn toàn bộ admin nav với user không phải admin

### FR-AUTH-04: Order ownership
- Khi customer đặt hàng lúc đăng nhập → gắn `user_id` vào order
- Guest checkout vẫn hoạt động (user_id = NULL)
- Customer đăng nhập chỉ thấy đơn của mình tại `/orders`
- Admin thấy toàn bộ đơn hàng

### FR-AUTH-05: Order Lookup bảo vệ
- Nếu customer đăng nhập → `/orders` tự động lấy đơn theo tài khoản (không cần nhập SĐT)
- Guest → vẫn nhập SĐT như hiện tại

### FR-AUTH-06: Backend route protection
- `POST /products`, `PUT /products/{id}`, `DELETE /products/{id}` → yêu cầu admin
- `PATCH /orders/{code}/status` → yêu cầu admin
- `GET /orders` (all) → yêu cầu admin
- `GET /orders/mine` → yêu cầu customer token
- `POST /orders` → public (guest + customer)
- `GET /products*` → public

---

## Non-Functional Requirements

### NFR-AUTH-01: Password security
- bcrypt với cost factor ≥ 12
- Không lưu plain-text password
- Thêm `bcrypt` hoặc `passlib[bcrypt]` qua `uv add`

### NFR-AUTH-02: JWT
- Token lưu trong localStorage (đủ cho local app, không phải production SaaS)
- Payload: `{ sub: user_id, role, email, exp }`
- Expiry: 7 ngày
- Thêm `python-jose[cryptography]` hoặc `pyjwt` qua `uv add`

### NFR-AUTH-03: Backward compatibility
- Tất cả tests hiện tại (27 pytest + 8 vitest + 3 playwright) vẫn pass
- Guest checkout không bị ảnh hưởng
- Seed data không thay đổi

### NFR-AUTH-04: Test coverage
- pytest: test đăng ký, đăng nhập, token invalid, admin-only routes
- Playwright: thêm test đăng nhập customer, xem đơn hàng của mình

---

## Addon Configuration (không thay đổi)
| Addon | Trạng thái |
|---|---|
| Security Essentials | Disabled |
| Property Testing | Disabled |
