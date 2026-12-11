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
- `shared/content.json`: nội dung trang chính sách và trang thông tin.

## Chưa làm

Đăng nhập OTP và giá theo nhóm thợ/đại lý (chưa chọn nhà cung cấp SMS), import ~10.000 mã từ Excel, Meilisearch, ảnh qua imgproxy, QR VietQR (cần số tài khoản công ty), Payoo/trả góp online.
