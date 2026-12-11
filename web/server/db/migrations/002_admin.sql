-- Quản trị GĐ1: tài khoản nhân viên (mật khẩu + 2FA TOTP bắt buộc), phiên đăng nhập, nhật ký thao tác.
CREATE TABLE admin_users (
  id             serial PRIMARY KEY,
  email          text NOT NULL,
  name           text NOT NULL,
  role           text NOT NULL CHECK (role IN ('owner', 'manager', 'sales', 'coordinator', 'accountant')),
  stores         int[] NOT NULL DEFAULT '{0,1,2}',   -- chỉ số SHOWROOMS: 0 Phú Nhuận, 1 Hòa Hưng, 2 Kho Quận 9
  password_hash  text NOT NULL,                      -- scrypt$N$r$p$salt$hash
  totp_secret    text,                               -- mã hoá AES-256-GCM; NULL = chưa cài ứng dụng xác thực
  totp_step      bigint NOT NULL DEFAULT 0,          -- bước 30 giây đã dùng gần nhất, chống dùng lại mã
  fails          int NOT NULL DEFAULT 0,
  locked_until   timestamptz,
  disabled_at    timestamptz,                        -- nghỉ việc: khoá, không xoá
  disabled_note  text,
  last_login_at  timestamptz,
  created_at     timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX admin_users_email ON admin_users (lower(email));

CREATE TABLE admin_sessions (
  token_hash   text PRIMARY KEY,                     -- sha256 của token trong cookie
  user_id      int NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  verified     boolean NOT NULL DEFAULT false,       -- false = mới qua mật khẩu, chờ mã 2FA
  enroll_secret text,                                -- lần đầu: secret TOTP chờ xác nhận (mã hoá)
  ip           text,
  user_agent   text,
  created_at   timestamptz NOT NULL DEFAULT now(),
  expires_at   timestamptz NOT NULL
);
CREATE INDEX admin_sessions_user ON admin_sessions (user_id);

CREATE TABLE audit_log (
  id       bigserial PRIMARY KEY,
  at       timestamptz NOT NULL DEFAULT now(),
  user_id  int REFERENCES admin_users(id),
  email    text,                                     -- giữ email kể cả khi sai mật khẩu (user_id NULL)
  ip       text,
  action   text NOT NULL,                            -- login, login.fail, order.status, product.update…
  target   text,
  detail   jsonb
);
CREATE INDEX audit_log_at ON audit_log (at DESC);

-- Nhật ký chỉ được thêm, không sửa, không xoá.
CREATE FUNCTION audit_log_readonly() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN RAISE EXCEPTION 'audit_log chỉ được thêm'; END $$;
CREATE TRIGGER audit_log_readonly BEFORE UPDATE OR DELETE ON audit_log FOR EACH ROW EXECUTE FUNCTION audit_log_readonly();

-- Ghi chú xử lý của nhân viên trên đơn, lead, khiếu nại.
ALTER TABLE orders ADD COLUMN staff_note text;
ALTER TABLE leads ADD COLUMN staff_note text, ADD COLUMN handled_by int REFERENCES admin_users(id), ADD COLUMN handled_at timestamptz;
ALTER TABLE complaints ADD COLUMN status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'acked', 'resolved')),
  ADD COLUMN staff_note text, ADD COLUMN handled_by int REFERENCES admin_users(id), ADD COLUMN handled_at timestamptz;
