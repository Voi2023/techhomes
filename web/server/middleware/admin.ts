// Mọi /api/admin/** (trừ /api/admin/auth/**) cần phiên đã qua 2FA.
// Thao tác ghi phải đến từ chính site (chặn CSRF, thêm vào cookie SameSite=Strict).
export default defineEventHandler(async event => {
  const path = event.path
  if (!path.startsWith('/api/admin/')) return
  if (event.method !== 'GET' && event.method !== 'HEAD') {
    const origin = getRequestHeader(event, 'origin')
    // So tên miền, không so http/https: sau Caddy app nhận http.
    if (origin && new URL(origin).host !== getRequestHost(event, { xForwardedHost: true })) throw createError({ statusCode: 403, statusMessage: 'Sai nguồn gửi' })
  }
  if (path.startsWith('/api/admin/auth/')) return
  const s = await readSession(event, true)
  if (!s) throw createError({ statusCode: 401, statusMessage: 'Phiên đăng nhập đã hết, vui lòng đăng nhập lại.' })
  event.context.admin = { id: s.id, email: s.email, name: s.name, role: s.role, stores: s.stores } satisfies AdminMe
})
