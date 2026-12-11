import type { H3Event } from 'h3'
import { decrypt, encrypt, newToken, sha256 } from '../lib/crypto'

export const ADMIN_COOKIE = 'th_admin'
export const PENDING_MIN = 5          // phút để nhập mã 2FA sau khi qua mật khẩu
export const SESSION_HOURS = 12       // một ca làm việc
export const MAX_FAILS = 5
export const LOCK_MIN = 15

/** Khoá mã hoá secret 2FA: NUXT_AUTH_SECRET = 64 ký tự hex (openssl rand -hex 32). */
function authKey(): Buffer {
  const hex = useRuntimeConfig().authSecret || process.env.AUTH_SECRET || ''
  if (!/^[0-9a-f]{64}$/i.test(hex)) throw createError({ statusCode: 500, statusMessage: 'Thiếu cấu hình NUXT_AUTH_SECRET (64 ký tự hex)' })
  return Buffer.from(hex, 'hex')
}
export const sealSecret = (s: string): string => encrypt(s, authKey())
export const openSecret = (s: string): string => decrypt(s, authKey())

export const clientIp = (event: H3Event): string =>
  getRequestHeader(event, 'cf-connecting-ip') || getRequestIP(event, { xForwardedFor: true }) || 'unknown'

export async function createSession(event: H3Event, userId: number, verified: boolean, enrollSecret?: string): Promise<void> {
  const token = newToken()
  const minutes = verified ? SESSION_HOURS * 60 : PENDING_MIN
  await useDb()`DELETE FROM admin_sessions WHERE expires_at < now()`
  await useDb()`INSERT INTO admin_sessions (token_hash, user_id, verified, enroll_secret, ip, user_agent, expires_at)
    VALUES (${sha256(token)}, ${userId}, ${verified}, ${enrollSecret ?? null}, ${clientIp(event)},
      ${(getRequestHeader(event, 'user-agent') ?? '').slice(0, 300)}, now() + ${`${minutes} minutes`}::interval)`
  setCookie(event, ADMIN_COOKIE, token, {
    httpOnly: true, sameSite: 'strict', secure: !import.meta.dev, path: '/', maxAge: minutes * 60,
  })
}

export async function dropSession(event: H3Event): Promise<void> {
  const token = getCookie(event, ADMIN_COOKIE)
  if (token) await useDb()`DELETE FROM admin_sessions WHERE token_hash = ${sha256(token)}`
  deleteCookie(event, ADMIN_COOKIE, { path: '/' })
}

export interface SessionRow {
  tokenHash: string; verified: boolean; enrollSecret: string | null
  id: number; email: string; name: string; role: Role; stores: number[]
  totpSecret: string | null; totpStep: number; fails: number
}

/** Phiên còn hạn của tài khoản chưa khoá. verified=true: đã qua 2FA. */
export async function readSession(event: H3Event, verified: boolean): Promise<SessionRow | null> {
  const token = getCookie(event, ADMIN_COOKIE)
  if (!token) return null
  const [s] = await useDb()<SessionRow[]>`
    SELECT s.token_hash, s.verified, s.enroll_secret, u.id, u.email, u.name, u.role, u.stores, u.totp_secret, u.totp_step, u.fails
    FROM admin_sessions s JOIN admin_users u ON u.id = s.user_id
    WHERE s.token_hash = ${sha256(token)} AND s.expires_at > now() AND s.verified = ${verified} AND u.disabled_at IS NULL`
  return s ?? null
}

/** Tài khoản đang đăng nhập (đã gắn ở server/middleware/admin.ts). */
export function useAdmin(event: H3Event): AdminMe {
  const a = event.context.admin as AdminMe | undefined
  if (!a) throw createError({ statusCode: 401, statusMessage: 'Chưa đăng nhập' })
  return a
}

/** Chặn nếu vai trò không có quyền. */
export function requirePerm(event: H3Event, perm: Perm): AdminMe {
  const a = useAdmin(event)
  if (!can(a.role, perm)) throw createError({ statusCode: 403, statusMessage: 'Tài khoản của bạn không có quyền này.' })
  return a
}

/** Ghi nhật ký thao tác (chỉ thêm, không sửa được). */
export async function audit(event: H3Event, action: string, target?: string | null, detail?: Record<string, unknown>, who?: { id?: number | null; email?: string }): Promise<void> {
  const a = event.context.admin as AdminMe | undefined
  await useDb()`INSERT INTO audit_log (user_id, email, ip, action, target, detail)
    VALUES (${who?.id ?? a?.id ?? null}, ${who?.email ?? a?.email ?? null}, ${clientIp(event)}, ${action}, ${target ?? null}, ${detail ? useDb().json(detail as never) : null})`
}

/** Giữ chỗ một lượt thử TRƯỚC khi kiểm mật khẩu/mã (một câu UPDATE nguyên tử): gửi song song cũng không quá MAX_FAILS lượt.
 *  false = đang khoá hoặc đã hết lượt. */
export async function takeAttempt(userId: number): Promise<boolean> {
  const rows = await useDb()`UPDATE admin_users SET fails = fails + 1
    WHERE id = ${userId} AND fails < ${MAX_FAILS} AND (locked_until IS NULL OR locked_until <= now()) RETURNING id`
  return rows.length > 0
}

/** Lượt thử sai: đủ MAX_FAILS thì khoá LOCK_MIN phút và bỏ mọi phiên chờ 2FA của tài khoản. */
export async function registerFail(userId: number): Promise<void> {
  const sql = useDb()
  const locked = await sql`UPDATE admin_users SET fails = 0, locked_until = now() + ${`${LOCK_MIN} minutes`}::interval
    WHERE id = ${userId} AND fails >= ${MAX_FAILS} RETURNING id`
  if (locked.length) await sql`DELETE FROM admin_sessions WHERE user_id = ${userId} AND NOT verified`
}

/** Mật khẩu đúng: trả lại lượt đã giữ (số lần sai trước đó vẫn tính cho bước 2FA). */
export async function refundAttempt(userId: number): Promise<void> {
  await useDb()`UPDATE admin_users SET fails = greatest(fails - 1, 0) WHERE id = ${userId}`
}
