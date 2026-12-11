import { hashPassword, randomPassword } from '../../../lib/crypto'

// Sửa tài khoản: tên, vai trò, nơi làm việc, khoá (nghỉ việc), mở khoá đăng nhập sai, đặt lại 2FA / mật khẩu.
// Đổi vai trò, khoá, đặt lại → đăng xuất người đó ngay.
export default defineEventHandler(async event => {
  const me = requirePerm(event, 'users.manage')
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isInteger(id)) throw createError({ statusCode: 400, statusMessage: 'Mã tài khoản sai' })
  const b = await readValid(event, UserPatch)
  const sql = useDb()
  const [u] = await sql<AdminUserRow[]>`SELECT id, email, name, role, stores, disabled_at FROM admin_users WHERE id = ${id}`
  if (!u) throw createError({ statusCode: 404, statusMessage: 'Không thấy tài khoản' })

  const self = id === me.id
  if (self && (b.disabled || (b.role && b.role !== u.role))) throw createError({ statusCode: 400, statusMessage: 'Không tự khoá hoặc tự đổi vai trò của chính mình.' })
  const losingOwner = u.role === 'owner' && ((b.role && b.role !== 'owner') || b.disabled)
  if (losingOwner) {
    const [row] = await sql<{ n: number }[]>`SELECT count(*)::int AS n FROM admin_users WHERE role = 'owner' AND disabled_at IS NULL AND id <> ${id}`
    if (!row?.n) throw createError({ statusCode: 400, statusMessage: 'Phải còn ít nhất một tài khoản Chủ đang dùng.' })
  }

  const password = b.resetPassword ? randomPassword() : undefined
  const set: Record<string, unknown> = {}
  if (b.name !== undefined) set.name = b.name
  if (b.role !== undefined) set.role = b.role
  if (b.stores !== undefined) set.stores = b.stores
  if (b.disabled !== undefined) Object.assign(set, { disabled_at: b.disabled ? new Date() : null, disabled_note: b.disabled ? (b.disabledNote || null) : null })
  if (b.unlock) Object.assign(set, { fails: 0, locked_until: null })
  if (b.reset2fa) Object.assign(set, { totp_secret: null, totp_step: 0 })
  if (password) set.password_hash = await hashPassword(password)
  if (!Object.keys(set).length) return { ok: true }

  await sql`UPDATE admin_users SET ${sql(set)} WHERE id = ${id}`
  const kick = (b.role && b.role !== u.role) || b.disabled || b.reset2fa || b.resetPassword || (b.stores !== undefined)
  if (kick && !self) await sql`DELETE FROM admin_sessions WHERE user_id = ${id}`
  const { name, role, stores, disabled, disabledNote, unlock, reset2fa, resetPassword } = b
  await audit(event, 'user.update', u.email, {
    ...(name !== undefined && name !== u.name ? { name: [u.name, name] } : {}),
    ...(role !== undefined && role !== u.role ? { role: [u.role, role] } : {}),
    ...(stores !== undefined ? { stores: [u.stores, stores] } : {}),
    ...(disabled !== undefined ? { disabled, disabledNote } : {}),
    ...(unlock ? { unlock } : {}), ...(reset2fa ? { reset2fa } : {}), ...(resetPassword ? { resetPassword } : {}),
  })
  return { ok: true, password }
})
