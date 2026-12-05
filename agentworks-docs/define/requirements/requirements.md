# Requirements — Take Ownership Web Shop

## Intent Check

- **User request**: Xây dựng web shop bán thiết bị điện tử đã qua sử dụng (laptop, điện thoại, máy tính bảng) với cửa hàng cho khách và trang admin cho chủ shop.
- **Request type**: New Project (Greenfield)
- **Scope**: System-wide — full-stack (FastAPI backend + React frontend)
- **Complexity**: Moderate — CRUD + business rules (stock, shipping, condition grade, battery)

---

## Functional Requirements

### FR-01: Trang chủ (Home)
- Hiển thị grid tất cả sản phẩm: ảnh, tên, giá (VND), badge condition grade, số % battery.
- Tìm kiếm tên sản phẩm (case-insensitive).
- Lọc theo category (Laptop, Phone, Tablet, Accessory) và theo grade (A, B, C, Parts).
- Sản phẩm hết hàng (stock = 0) hiển thị nhãn "Sold out".
- Sort theo giá hoặc battery (extra).

### FR-02: Trang sản phẩm (Product Detail)
- Ảnh, mô tả, giá, grade với giải thích ý nghĩa, battery bar, số lượng tồn kho.
- Quantity picker, nút Add to Cart.
- Không cho thêm quá stock hoặc thêm sản phẩm hết hàng.

### FR-03: Giỏ hàng (Cart)
- Header luôn hiển thị tổng số lượng item trong giỏ (đếm từng unit).
- Thay đổi số lượng, xóa sản phẩm.
- Hiển thị: subtotal, phí ship, tổng.
- Giỏ hàng tồn tại sau khi refresh (extra — dùng localStorage).

### FR-04: Checkout
- Form: tên, số điện thoại, email, địa chỉ — tất cả bắt buộc.
- Validation: trường trống → hiển thị lỗi, không tạo đơn.
- Validation nâng cao (extra): SĐT đúng 10 chữ số bắt đầu bằng 0; email dạng name@domain.com.
- Sau khi đặt hàng thành công: chuyển sang trang Confirmation hiển thị mã đơn và tổng tiền.

### FR-05: Tính phí ship
- Subtotal ≥ 500.000 ₫ → ship miễn phí.
- Subtotal < 500.000 ₫ → phí ship 30.000 ₫.
- Total = subtotal + phí ship.

### FR-06: Stock
- Đặt hàng → trừ stock tương ứng.
- Không cho đặt quá stock.
- Không cho đặt sản phẩm hết hàng (stock = 0).

### FR-07: Admin — Sản phẩm
- Bảng danh sách sản phẩm: tên, category, grade, battery, giá, stock.
- Thêm mới và chỉnh sửa sản phẩm (bao gồm grade, battery).
- Sản phẩm mới có thể không có ảnh hoặc chọn ảnh có sẵn trong seed/images/.
- Xóa sản phẩm (extra) — xác nhận trước khi xóa.

### FR-08: Admin — Đơn hàng
- Bảng danh sách đơn hàng, mới nhất trước: mã đơn, khách hàng, tổng, trạng thái.
- Thay đổi trạng thái đơn hàng (extra): New → Shipping → Completed / Cancelled.
- Hủy đơn (Cancelled) → hoàn stock các sản phẩm trong đơn.

### FR-09: Tra cứu đơn hàng (Extra)
- Khách nhập SĐT → xem danh sách đơn hàng và trạng thái.

### FR-10: Admin Overview (Extra)
- Doanh thu tổng (tất cả đơn không bị Cancelled, bao gồm ship).
- Số lượng đơn hàng.
- Danh sách thiết bị sắp hết hàng (stock ≤ 3, kể cả hết hàng).

### FR-11: Dữ liệu seed
- Lần đầu chạy tự load 10 sản phẩm từ `seed/seed-products.json`.
- `npm run seed` reset về dữ liệu gốc, xóa đơn hàng.

---

## Non-Functional Requirements

### NFR-01: Commands
- `npm install` → cài cả frontend và backend (postinstall chạy `uv sync`).
- `npm run dev` → khởi động backend (FastAPI) + frontend (Vite) đồng thời.
- `npm run seed` → reset database.
- `npm test` → chạy Vitest + pytest + Playwright, fail nếu có test lỗi.

### NFR-02: Tech Stack (cố định)
- **Frontend**: Node.js 22.12+, TypeScript, React, Vite — trong `frontend/`.
- **Backend**: Python 3.12, uv, FastAPI — trong `backend/`.
- **Database**: SQLite, SQLAlchemy Core (không dùng raw SQL).
- **Tests**: Vitest (frontend unit), pytest (backend unit), Playwright (e2e).

### NFR-03: Persistence
- Dữ liệu tồn tại sau restart.
- Backend phục vụ ảnh từ `seed/images/`.

### NFR-04: Brand
- Font: Instrument Sans (body/heading), Instrument Serif (accent), JetBrains Mono (code/số).
- Màu: Sea Green #06D6A0, Marigold #FFC145, Coral #F78C6B, Cerulean #118AB2, Raspberry #EF476F.
- Nền: #F0F4F5 (light), panels/cards trắng bo tròn.
- Tiền VND format: `190.000 ₫`.

### NFR-05: Tiền tệ
- Tiền là số nguyên VND. Format chỉ ở frontend.
- Backend là source of truth cho giá và stock.

### NFR-06: Tests
- Pytest: test shipping rules + stock rules.
- Vitest: test frontend logic.
- Playwright: e2e test đặt hàng (tự khởi động app, dùng Chrome).
- Tests dùng database riêng.

---

## Addon Configuration

| Addon | Trạng thái | Lý do |
|---|---|---|
| Security Essentials | Disabled | Prototype 90 phút, không phải production |
| Property Testing | Disabled | CRUD app đơn giản |

---

## Tóm tắt yêu cầu chính

**Bắt buộc**: Home, Product Detail, Cart, Checkout + Confirmation, Admin Products, Admin Orders, Shipping rules, Stock rules, Seed data, 4 commands npm.

**Extras (ưu tiên theo độ đơn giản)**:
1. Cart survive refresh (localStorage)
2. Validation phone/email
3. Sort sản phẩm
4. Delete product (admin)
5. Change order status + hoàn stock khi Cancelled
6. Order lookup (phone)
7. Admin overview
