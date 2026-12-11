# Website Techhomes (GĐ1)

Nuxt 4 + PostgreSQL 16. Giao diện chép từ bản demo khách duyệt (`docs/prototype/`), cùng tên class CSS.

## Chạy lần đầu

```bash
cp .env.example .env
pnpm install
pnpm db:up        # Postgres dev ở cổng 5433 (dữ liệu trong .data/)
pnpm db:migrate
pnpm db:seed      # 4 danh mục, 41 sản phẩm demo, 2 redirect mẫu
pnpm dev          # http://localhost:3000
```

## Trang quản trị (`/admin`)

Đăng nhập email + mật khẩu + mã 2FA (Google/Microsoft Authenticator), bắt buộc mọi tài khoản. Sai 5 lần khoá 15 phút.

```bash
openssl rand -hex 32                  # dán vào NUXT_AUTH_SECRET trong .env (mã hoá secret 2FA)
pnpm admin:create chu@techhomes.vn "Chủ Techhomes"   # tài khoản chủ đầu tiên, in mật khẩu một lần
```

Lần đầu đăng nhập quét mã QR. Chủ tạo tài khoản khác ở **Tài khoản & quyền**; mất điện thoại thì chủ bấm **Đặt lại 2FA**,
hoặc chạy lại `pnpm admin:create <email> "<tên>"` (đặt lại mật khẩu + 2FA, giữ vai trò). Mọi thao tác ghi vào **Nhật ký thao tác** (database chặn sửa/xoá).

## Kiểm tra trước khi báo xong

```bash
pnpm test                 # quy tắc tiền, phí lắp, tìm kiếm
pnpm exec nuxi typecheck
pnpm build
```

Mở trình duyệt ở bề ngang 390px và 1280px: không lỗi console, không tràn ngang.

## Cấu trúc

- `shared/utils/shop.ts`: quy tắc dùng chung cho trình duyệt và server (phí lắp, trả góp, số điện thoại). Server luôn tính lại giá, không tin giá từ trình duyệt.
- `server/api/`: danh mục, sản phẩm, gợi ý tìm kiếm, đặt hàng, tra cứu/huỷ đơn, đặt lịch lắp, lead, khiếu nại.
- `server/db/migrations/`: SQL thuần, chạy theo thứ tự tên file.
- `server/lib/crypto.ts`: băm mật khẩu (scrypt), TOTP (RFC 6238), mã hoá AES-GCM, chỉ dùng `node:crypto`. Quyền theo vai trò: `shared/utils/admin.ts`.
- `shared/content.json`: nội dung trang chính sách và trang thông tin.

## Chưa làm

Bán tại showroom, kho, MISA, bảo hành, nhân sự (GĐ2–GĐ4). Tải ảnh sản phẩm trong quản trị (cùng lúc với imgproxy). Đăng nhập OTP cho khách và giá theo nhóm thợ/đại lý (chưa chọn nhà cung cấp SMS), import ~10.000 mã từ Excel, Meilisearch, ảnh qua imgproxy, QR VietQR (cần số tài khoản công ty), Payoo/trả góp online.
