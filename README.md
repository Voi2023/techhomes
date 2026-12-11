# Techhomes — tài liệu dự án

Bộ tài liệu làm lại website bán hàng và hệ thống vận hành cho **Techhomes** (techhomes.vn — đại lý Hafele, Blum tại TP.HCM).

- `docs/specs/` — yêu cầu, đề xuất, báo giá, design system, cấu hình VPS (mở `docs/specs/index.html`)
- `docs/prototype/` — giao diện click được · `docs/tai-lieu/` — tài liệu chức năng

Các trang trong `docs/` có khoá mật khẩu (`docs/gate.js`); xin mật khẩu từ người quản lý dự án.

## Làm việc với Claude Code + ECC

Mở thư mục này bằng Claude Code. Lần đầu sẽ được hỏi cài các plugin khai báo trong `.claude/settings.json`: **ECC** (hook mức `standard`), **claude-mem** (nhớ ngữ cảnh giữa các phiên), **nuxt-skills**. Đồng ý cài, rồi chạy `/reload-plugins`.

| Có gì | Ở đâu | Tác dụng |
|---|---|---|
| Hướng dẫn dự án | `CLAUDE.md` | Cách kiểm tra, dữ liệu không được commit, 4 trang phải khớp số liệu |
| Rules ECC | `.claude/rules/ecc/` | `common/` luôn nạp; `web/`, `typescript/`, `vue/`, `nuxt/` chỉ nạp khi sửa file đúng loại |
| Skill ngôn ngữ | `.claude/skills/` | `typescript-patterns`, `vue-patterns`, `nuxt4-patterns`, `postgres-patterns`, `database-migrations` |
| Hook ECC | plugin | Hỏi căn cứ trước khi sửa/xoá file, cảnh báo chi phí phiên, chặn lệnh nguy hiểm |

Luồng hằng ngày:

1. **Lên kế hoạch** việc lớn: `/ecc:plan` (hoặc `/ecc:feature-dev`).
2. **Làm**: nói việc cần làm; hook ECC sẽ hỏi căn cứ trước lần sửa file đầu — trả lời ngắn rồi tiếp tục.
3. **Kiểm tra** trước khi báo xong: `/ecc:verification-loop`, hoặc theo mục "Kiểm tra" trong `CLAUDE.md`.
4. **Review**: `/ecc:code-review` cho thay đổi chưa commit.
5. **Commit**: `/ecc:prp-commit` hoặc nhờ Claude commit; không bao giờ commit `docs/data/`.

Hook quá chặt? Đổi `hook_profile` trong `.claude/settings.json` sang `minimal` (hoặc `off`). Cập nhật rules/skill: chép lại từ `~/.claude/plugins/cache/ecc/ecc/<phiên bản>/` (skills) và `~/.claude/plugins/marketplaces/ecc/rules/` (rules).
