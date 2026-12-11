import { hashPassword, randomPassword } from '../../../lib/crypto'

// Chủ tạo tài khoản. Mật khẩu ngẫu nhiên trả về MỘT lần; người dùng cài 2FA ở lần đăng nhập đầu.
export default defineEventHandler(async event => {
  requirePerm(event, 'users.manage')
  const b = await readValid(event, UserCreate)
  const password = randomPassword()
  const [u] = await useDb()<{ id: number }[]>`
    INSERT INTO admin_users (email, name, role, stores, password_hash)
    VALUES (${b.email}, ${b.name}, ${b.role}, ${b.stores}, ${await hashPassword(password)})
    ON CONFLICT (lower(email)) DO NOTHING RETURNING id`
  if (!u) throw createError({ statusCode: 409, statusMessage: 'Email này đã có tài khoản.' })
  await audit(event, 'user.create', b.email, { name: b.name, role: b.role, stores: b.stores })
  return { id: u.id, password }
})
