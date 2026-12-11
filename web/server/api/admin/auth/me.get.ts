// Tài khoản đang đăng nhập; 401 nếu chưa qua 2FA.
export default defineEventHandler(async event => {
  const s = await readSession(event, true)
  if (!s) throw createError({ statusCode: 401, statusMessage: 'Chưa đăng nhập' })
  return { id: s.id, email: s.email, name: s.name, role: s.role, stores: s.stores } satisfies AdminMe
})
