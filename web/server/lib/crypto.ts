// Mật khẩu, TOTP (RFC 6238), mã hoá secret. Chỉ dùng node:crypto, không auto-import Nuxt,
// để script dòng lệnh (server/db/create-admin.mjs) và test cũng import được.
import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, randomInt, scrypt, timingSafeEqual } from 'node:crypto'

const SCRYPT = { N: 16384, r: 8, p: 1, keylen: 64 }

function scryptAsync(pw: string, salt: Buffer, N: number, r: number, p: number, keylen: number): Promise<Buffer> {
  return new Promise((ok, fail) => scrypt(pw, salt, keylen, { N, r, p, maxmem: 64 * 1024 * 1024 }, (e, k) => (e ? fail(e) : ok(k))))
}

/** Băm mật khẩu: "scrypt$N$r$p$salt$hash" (base64). */
export async function hashPassword(pw: string): Promise<string> {
  const salt = randomBytes(16)
  const { N, r, p, keylen } = SCRYPT
  const key = await scryptAsync(pw, salt, N, r, p, keylen)
  return ['scrypt', N, r, p, salt.toString('base64'), key.toString('base64')].join('$')
}

export async function verifyPassword(pw: string, stored: string): Promise<boolean> {
  const [algo, N, r, p, salt, hash] = stored.split('$')
  if (algo !== 'scrypt' || !salt || !hash) return false
  const want = Buffer.from(hash, 'base64')
  const got = await scryptAsync(pw, Buffer.from(salt, 'base64'), Number(N), Number(r), Number(p), want.length)
  return timingSafeEqual(want, got)
}

/** Mật khẩu ngẫu nhiên 16 ký tự, bỏ ký tự dễ nhầm (0/O, 1/l/I). */
export function randomPassword(len = 16): string {
  const abc = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  return Array.from({ length: len }, () => abc[randomInt(abc.length)]).join('')
}

const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
export function base32Encode(buf: Buffer): string {
  let bits = 0, val = 0, out = ''
  for (const b of buf) {
    val = (val << 8) | b; bits += 8
    while (bits >= 5) { out += B32[(val >>> (bits - 5)) & 31]; bits -= 5 }
  }
  return bits > 0 ? out + B32[(val << (5 - bits)) & 31] : out
}
export function base32Decode(s: string): Buffer {
  let bits = 0, val = 0
  const out: number[] = []
  for (const c of s.replace(/[\s=]/g, '').toUpperCase()) {
    const i = B32.indexOf(c)
    if (i < 0) throw new Error('base32 không hợp lệ')
    val = (val << 5) | i; bits += 5
    if (bits >= 8) { out.push((val >>> (bits - 8)) & 255); bits -= 8 }
  }
  return Buffer.from(out)
}

export const TOTP_PERIOD = 30
export const newTotpSecret = (): string => base32Encode(randomBytes(20))

/** Mã 6 số tại bước `step` (HOTP, HMAC-SHA1). */
export function totpAt(secretB32: string, step: number, digits = 6): string {
  const msg = Buffer.alloc(8)
  msg.writeBigUInt64BE(BigInt(step))
  const h = createHmac('sha1', base32Decode(secretB32)).update(msg).digest()
  const o = h[h.length - 1]! & 15
  const n = (h.readUInt32BE(o) & 0x7fffffff) % 10 ** digits
  return String(n).padStart(digits, '0')
}

/** Kiểm tra mã, cho lệch ±1 bước (đồng hồ điện thoại chạy lệch). Trả bước khớp, hoặc null.
 *  Bước phải lớn hơn `lastStep` để một mã không dùng được hai lần. */
export function totpVerify(secretB32: string, code: string, lastStep = 0, now = Date.now()): number | null {
  if (!/^\d{6}$/.test(code)) return null
  const cur = Math.floor(now / 1000 / TOTP_PERIOD)
  for (const step of [cur - 1, cur, cur + 1]) {
    if (step <= lastStep) continue
    if (timingSafeEqual(Buffer.from(totpAt(secretB32, step)), Buffer.from(code))) return step
  }
  return null
}

export const otpauthUri = (secret: string, email: string, issuer = 'Techhomes'): string =>
  `otpauth://totp/${encodeURIComponent(`${issuer}:${email}`)}?secret=${secret}&issuer=${encodeURIComponent(issuer)}&algorithm=SHA1&digits=6&period=${TOTP_PERIOD}`

/** AES-256-GCM. key = 32 byte. Kết quả "iv.tag.data" base64url. */
export function encrypt(text: string, key: Buffer): string {
  const iv = randomBytes(12)
  const c = createCipheriv('aes-256-gcm', key, iv)
  const data = Buffer.concat([c.update(text, 'utf8'), c.final()])
  return [iv, c.getAuthTag(), data].map(b => b.toString('base64url')).join('.')
}
export function decrypt(box: string, key: Buffer): string {
  const [iv, tag, data] = box.split('.').map(s => Buffer.from(s, 'base64url'))
  if (!iv || !tag || !data) throw new Error('Chuỗi mã hoá hỏng')
  const d = createDecipheriv('aes-256-gcm', key, iv)
  d.setAuthTag(tag)
  return Buffer.concat([d.update(data), d.final()]).toString('utf8')
}

export const sha256 = (s: string): string => createHash('sha256').update(s).digest('hex')
export const newToken = (): string => randomBytes(32).toString('base64url')
