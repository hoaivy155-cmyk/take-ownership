# Execution Plan — Giai đoạn 3: Auth & Authorization

## Phân tích kiến trúc hiện tại

### Backend (FastAPI + SQLAlchemy Core + SQLite)
- Không có auth layer nào
- Tất cả routes đều public
- Orders không có `user_id`

### Frontend (React + Vite)
- Không có auth state
- Header hiển thị admin links cho tất cả
- Order Lookup dùng SĐT, không cần login

### Điểm không được phá vỡ
- `POST /orders` với guest (không token) → vẫn hoạt động
- `GET /products` → vẫn public
- Tests hiện tại dùng TestClient không có token → routes public không thay đổi behavior

---

## Phương án xác thực: JWT stateless

**Lý do chọn JWT (không dùng session):**
- Phù hợp với FastAPI / React SPA
- Không cần Redis hay session store
- Đơn giản, dễ test
- Stateless — restart server không mất session

**Libraries:**
- `passlib[bcrypt]` — hash password
- `python-jose[cryptography]` — tạo/verify JWT
- Cả hai cài qua `uv add`

---

## Database Schema — thêm mới

```sql
-- Bảng mới
users (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  email       TEXT UNIQUE NOT NULL,
  name        TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role        TEXT NOT NULL DEFAULT 'customer',  -- 'customer' | 'admin'
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
)

-- Thay đổi bảng orders: thêm cột nullable
orders.user_id  INTEGER REFERENCES users(id)  -- NULL = guest
```

**Seed admin account:** seed.py tạo 1 admin mặc định:
- email: `admin@takeownership.vn`
- password: `admin123` (hash bằng bcrypt)
- role: `admin`

---

## Kế hoạch triển khai theo Milestone

### Milestone A — Backend Auth Core
**Thời gian ước tính: ~20 phút**

1. `uv add "passlib[bcrypt]" "python-jose[cryptography]"`
2. Thêm bảng `users` vào `db.py`
3. Thêm cột `user_id` vào `orders` (migration-safe: ALTER TABLE hoặc recreate)
4. Tạo `backend/app/auth.py`: hash password, tạo JWT, verify JWT
5. Tạo `backend/app/routes/auth.py`: POST /auth/register, POST /auth/login, GET /auth/me
6. Cập nhật `backend/seed.py`: tạo admin account
7. Thêm dependency `get_current_user`, `require_admin` vào FastAPI routes
8. Bảo vệ các routes admin: POST/PUT/DELETE products, PATCH order status, GET /orders (all)
9. Thêm `GET /orders/mine` cho customer đã login
10. Pytest tests: register, login, unauthorized access

**Backward compatibility:**
- `POST /orders` vẫn nhận request không có token (guest)
- `GET /products*` vẫn public
- Tests hiện tại dùng conftest.py không có token → không ảnh hưởng

---

### Milestone B — Frontend Auth
**Thời gian ước tính: ~20 phút**

1. Thêm `AuthContext.tsx`: lưu token + user info, persist localStorage
2. Thêm vào `api.ts`: `register()`, `login()`, `logout()`, `getMe()`
3. Tạo `pages/Login.tsx` (customer)
4. Tạo `pages/Register.tsx` (customer)
5. Tạo `pages/AdminLogin.tsx` (admin riêng)
6. Cập nhật `Header.tsx`: ẩn admin links với non-admin, hiển thị tên user / nút logout
7. Cập nhật `OrderLookup.tsx`: nếu đã login → tự lấy đơn, không cần nhập SĐT
8. Cập nhật `Checkout.tsx`: nếu đã login → prefill name/email, gửi token
9. Cập nhật `api.ts`: attach `Authorization: Bearer <token>` cho các call cần auth

---

### Milestone C — Tests + Cleanup
**Thời gian ước tính: ~10 phút**

1. Chạy toàn bộ 38 tests hiện tại → xác nhận pass
2. Thêm pytest tests cho auth routes
3. Cập nhật SUBMISSION.md
4. Commit

---

## Rủi ro và cách xử lý

| Rủi ro | Xử lý |
|---|---|
| `ALTER TABLE orders ADD COLUMN user_id` không có trên SQLite | Dùng `create_tables()` với `checkfirst` — SQLAlchemy tự bỏ qua nếu column đã có; migration đơn giản bằng raw ALTER |
| Tests hiện tại bị ảnh hưởng | Routes public không thay đổi; conftest không gửi token |
| Playwright e2e test 1 (place order) dùng guest | Giữ nguyên luồng guest, test không cần thay đổi |
| Token hết hạn trong e2e test | Expiry 7 ngày, không ảnh hưởng |

---

## Phân quyền route — tóm tắt

| Route | Public | Customer | Admin |
|---|---|---|---|
| GET /products* | ✅ | ✅ | ✅ |
| POST /products | ❌ | ❌ | ✅ |
| PUT /products/{id} | ❌ | ❌ | ✅ |
| DELETE /products/{id} | ❌ | ❌ | ✅ |
| POST /orders | ✅ (guest) | ✅ | ✅ |
| GET /orders (all) | ❌ | ❌ | ✅ |
| GET /orders/mine | ❌ | ✅ | ✅ |
| PATCH /orders/{code}/status | ❌ | ❌ | ✅ |
| GET /orders/{code} | ❌ | owner only | ✅ |
| POST /auth/register | ✅ | — | — |
| POST /auth/login | ✅ | — | — |
| GET /auth/me | ❌ | ✅ | ✅ |
