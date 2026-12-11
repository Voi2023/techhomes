// Tạo tài khoản quản trị đầu tiên (chủ) hoặc đặt lại mật khẩu + 2FA khi mất điện thoại.
//   pnpm admin:create chu@techhomes.vn "Chủ Techhomes" [owner]
// In mật khẩu ngẫu nhiên một lần. Lần đăng nhập đầu sẽ quét mã QR cài ứng dụng xác thực.
import postgres from 'postgres'
import { hashPassword, randomPassword } from '../lib/crypto.ts'

const [email, name, role = 'owner'] = process.argv.slice(2)
if (!email || !name) { console.error('Cách dùng: pnpm admin:create <email> "<tên>" [owner|manager|sales|coordinator|accountant]'); process.exit(1) }
const url = process.env.DATABASE_URL || process.env.NUXT_DATABASE_URL
if (!url) throw new Error('Thiếu DATABASE_URL')
const sql = postgres(url, { onnotice: () => {} })
const pw = randomPassword()
const hash = await hashPassword(pw)
const [u] = await sql`
  INSERT INTO admin_users (email, name, role, password_hash) VALUES (${email.toLowerCase()}, ${name}, ${role}, ${hash})
  ON CONFLICT (lower(email)) DO UPDATE SET password_hash = EXCLUDED.password_hash, totp_secret = NULL, totp_step = 0,
    fails = 0, locked_until = NULL, disabled_at = NULL
  RETURNING id, (xmax = 0) AS created`
await sql`DELETE FROM admin_sessions WHERE user_id = ${u.id}`
await sql`INSERT INTO audit_log (user_id, email, action, detail) VALUES (${u.id}, ${email.toLowerCase()}, ${u.created ? 'user.create' : 'user.reset'}, ${sql.json({ by: 'cli', role })})`
await sql.end()
console.log(`${u.created ? 'Đã tạo' : 'Đã đặt lại'} ${email} (${role}).\nMật khẩu: ${pw}\nĐăng nhập ở /admin/dang-nhap, quét mã QR bằng Google Authenticator / Microsoft Authenticator.`)
