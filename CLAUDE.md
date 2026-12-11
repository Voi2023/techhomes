# Techhomes

Tài liệu, prototype HTML tĩnh và website thật ở `web/` (Nuxt 4 + PostgreSQL, xem `docs/tai-lieu/index.html`). Chưa có CI.

- ECC bật qua plugin (`.claude/settings.json`, hook profile `standard`); rules ở `.claude/rules/ecc/` (common luôn nạp; web/typescript/vue/nuxt chỉ nạp theo đường dẫn file); skill ngôn ngữ ở `.claude/skills/`. Hướng dẫn dùng hằng ngày: README.
- `docs/data/` là dữ liệu khách (giá đại lý, ~800MB), đã gitignore — không commit, không gửi ra ngoài.

## Kiểm tra trước khi báo xong

- Bảng giá: `XLSX_PATH=<đường dẫn tới …/node_modules/xlsx> node docs/prototype/assets/price-reader.test.js [docs/data/price]`
- Trang HTML: mở bằng trình duyệt, set `localStorage['techhomes-gate']` = `HASH` trong `docs/gate.js` để qua khoá; không có lỗi console.
- Website thật (`web/`, Nuxt 4): `cd web && pnpm test && pnpm exec nuxi typecheck && pnpm build`; chạy dev xem `web/README.md`.
- Website prototype: shell mỏng (`home/category/product/cart/trang.html`) gọi `webPage(kind)` trong `assets/web.js`; nội dung chính sách/trang ở `assets/web-content.js`.
- Số tiền, lịch, thời gian trong `docs/gioi-thieu.html`, `docs/specs/02-de-xuat.html`, `docs/specs/03-bao-gia.html`, `docs/tai-lieu/index.html` phải khớp nhau — sửa một chỗ thì sửa cả bốn.

## Agent skills

### Issue tracker

Issue nằm ở GitHub Issues của `Voi2023/techhomes`, thao tác qua `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Dùng 5 nhãn mặc định (needs-triage, needs-info, ready-for-agent, ready-for-human, wontfix). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` và `docs/adr/` ở gốc repo, skill tự tạo khi cần. See `docs/agents/domain.md`.
