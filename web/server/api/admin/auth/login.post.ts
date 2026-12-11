import { z } from 'zod'
import { renderSVG } from 'uqr'
import { newTotpSecret, otpauthUri, verifyPassword } from '../../../lib/crypto'

const Input = z.object({ email: z.string().trim().toLowerCase().email().max(120), password: z.string().min(1).max(200) })
// Băm giả để email không tồn tại cũng mất thời gian như email có thật (không dò được email).
const DUMMY = 'scrypt$16384$8$1$AAAAAAAAAAAAAAAAAAAAAA==$' + 'A'.repeat(86) + '=='
const BAD = 'Email hoặc mật khẩu chưa đúng.'

interface UserRow { id: number; email: string; name: string; role: Role; passwordHash: string; totpSecret: string | null; lockedMin: number | null }

// Bước 1: email + mật khẩu → phiên chờ 2FA (5 phút). Lần đầu: trả mã QR để cài ứng dụng xác thực.
export default defineEventHandler(async event => {
  rateLimit(event, 'admin-login', 10)
  const { email, password } = await readValid(event, Input)
  const sql = useDb()
  const [u] = await sql<UserRow[]>`SELECT id, email, name, role, password_hash, totp_secret,
      ceil(extract(epoch FROM locked_until - now()) / 60)::int AS locked_min
    FROM admin_users WHERE lower(email) = ${email} AND disabled_at IS NULL`
  const lockMsg = (): never => {
    throw createError({ statusCode: 423, statusMessage: `Sai quá ${MAX_FAILS} lần. Thử lại sau ${Math.max(u?.lockedMin ?? 0, 1)} phút hoặc nhờ chủ mở khoá.` })
  }
  if (u && !(await takeAttempt(u.id))) lockMsg()
  const ok = await verifyPassword(password, u?.passwordHash ?? DUMMY)
  if (!u || !ok) {
    if (u) await registerFail(u.id)
    await audit(event, 'login.fail', null, { step: 'password' }, { id: u?.id ?? null, email })
    throw createError({ statusCode: 401, statusMessage: BAD })
  }
  await refundAttempt(u.id)
  // Mỗi tài khoản một phiên chờ 2FA: mở thêm phiên không tăng số lần đoán mã.
  await sql`DELETE FROM admin_sessions WHERE user_id = ${u.id} AND NOT verified`
  await dropSession(event)
  if (u.totpSecret) {
    await createSession(event, u.id, false)
    return { name: u.name, enroll: null }
  }
  const secret = newTotpSecret()
  await createSession(event, u.id, false, sealSecret(secret))
  const uri = otpauthUri(secret, u.email)
  return { name: u.name, enroll: { secret, qr: renderSVG(uri, { border: 1 }) } }
})

