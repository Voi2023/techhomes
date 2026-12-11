import { z } from 'zod'
import { totpVerify } from '../../../lib/crypto'

const Input = z.object({ code: z.string().trim().regex(/^\d{6}$/, 'Mã gồm 6 chữ số') })

// Bước 2: mã 6 số từ ứng dụng xác thực → phiên làm việc 12 giờ (token mới, bỏ phiên chờ).
export default defineEventHandler(async event => {
  rateLimit(event, 'admin-verify', 10)
  const { code } = await readValid(event, Input)
  const s = await readSession(event, false)
  if (!s) throw createError({ statusCode: 401, statusMessage: 'Hết thời gian nhập mã. Đăng nhập lại từ đầu.' })
  const sealed = s.enrollSecret ?? s.totpSecret
  if (!sealed) throw createError({ statusCode: 401, statusMessage: 'Đăng nhập lại từ đầu.' })
  const step = totpVerify(openSecret(sealed), code, s.totpStep)
  const who = { id: s.id, email: s.email }
  if (step === null) {
    await registerFail(s.id)
    await audit(event, 'login.fail', null, { step: '2fa' }, who)
    const [u] = await useDb()<{ locked: boolean }[]>`SELECT locked_until > now() AS locked FROM admin_users WHERE id = ${s.id}`
    if (u?.locked) {
      await dropSession(event)
      throw createError({ statusCode: 423, statusMessage: `Sai quá ${MAX_FAILS} lần. Tạm khoá ${LOCK_MIN} phút.` })
    }
    throw createError({ statusCode: 400, statusMessage: 'Mã chưa đúng hoặc đã hết hạn (mã đổi mỗi 30 giây).' })
  }
  await useDb()`UPDATE admin_users SET totp_step = ${step}, fails = 0, locked_until = NULL, last_login_at = now()
      ${s.enrollSecret ? useDb()`, totp_secret = ${s.enrollSecret}` : useDb()``}
    WHERE id = ${s.id}`
  await dropSession(event)
  await createSession(event, s.id, true)
  await audit(event, s.enrollSecret ? 'login.2fa-enrolled' : 'login', null, undefined, who)
  return { id: s.id, email: s.email, name: s.name, role: s.role, stores: s.stores } satisfies AdminMe
})
