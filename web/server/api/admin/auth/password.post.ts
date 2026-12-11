import { z } from 'zod'
import { hashPassword, verifyPassword } from '../../../lib/crypto'

const Input = z.object({
  current: z.string().min(1).max(200),
  next: z.string().min(10, 'Mật khẩu mới tối thiểu 10 ký tự').max(200),
})

// Tự đổi mật khẩu. Các phiên khác của tài khoản bị đăng xuất.
export default defineEventHandler(async event => {
  rateLimit(event, 'admin-password', 5)
  const s = await readSession(event, true)
  if (!s) throw createError({ statusCode: 401, statusMessage: 'Chưa đăng nhập' })
  const { current, next } = await readValid(event, Input)
  const sql = useDb()
  const [u] = await sql<{ passwordHash: string }[]>`SELECT password_hash FROM admin_users WHERE id = ${s.id}`
  if (!u || !(await verifyPassword(current, u.passwordHash))) throw createError({ statusCode: 400, statusMessage: 'Mật khẩu hiện tại chưa đúng.' })
  await sql`UPDATE admin_users SET password_hash = ${await hashPassword(next)} WHERE id = ${s.id}`
  await sql`DELETE FROM admin_sessions WHERE user_id = ${s.id} AND token_hash <> ${s.tokenHash}`
  await audit(event, 'password.change', null, undefined, { id: s.id, email: s.email })
  return { ok: true }
})
