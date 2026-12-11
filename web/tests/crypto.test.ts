import { test } from 'node:test'
import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { base32Decode, base32Encode, decrypt, encrypt, hashPassword, totpAt, totpVerify, verifyPassword } from '../server/lib/crypto.ts'

// RFC 6238 phụ lục B: secret ASCII "12345678901234567890", SHA1, 8 số.
const RFC = base32Encode(Buffer.from('12345678901234567890'))

test('TOTP khớp bộ test RFC 6238', () => {
  assert.equal(totpAt(RFC, Math.floor(59 / 30), 8), '94287082')
  assert.equal(totpAt(RFC, Math.floor(1111111109 / 30), 8), '07081804')
  assert.equal(totpAt(RFC, Math.floor(20000000000 / 30), 8), '65353130')
})

test('TOTP: nhận lệch ±1 bước, chặn dùng lại mã, chặn mã sai', () => {
  const now = 1_800_000_000_000
  const step = Math.floor(now / 30_000)
  const code = totpAt(RFC, step)
  assert.equal(totpVerify(RFC, code, 0, now), step)
  assert.equal(totpVerify(RFC, totpAt(RFC, step - 1), 0, now), step - 1)
  assert.equal(totpVerify(RFC, totpAt(RFC, step - 2), 0, now), null)
  assert.equal(totpVerify(RFC, code, step, now), null, 'mã đã dùng')
  assert.equal(totpVerify(RFC, '12345', 0, now), null)
})

test('base32 hai chiều', () => {
  const b = randomBytes(20)
  assert.deepEqual(base32Decode(base32Encode(b)), b)
})

test('mật khẩu scrypt', async () => {
  const h = await hashPassword('mật khẩu đúng')
  assert.ok(await verifyPassword('mật khẩu đúng', h))
  assert.ok(!(await verifyPassword('mật khẩu sai', h)))
  assert.ok(!(await verifyPassword('x', 'bcrypt$abc')))
})

test('AES-GCM: giải mã đúng, sửa dữ liệu thì lỗi', () => {
  const key = randomBytes(32)
  const box = encrypt('JBSWY3DPEHPK3PXP', key)
  assert.equal(decrypt(box, key), 'JBSWY3DPEHPK3PXP')
  const [iv, tag, data] = box.split('.')
  assert.throws(() => decrypt([iv, tag, data!.slice(0, -2) + 'AA'].join('.'), key))
})
