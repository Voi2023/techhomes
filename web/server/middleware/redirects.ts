// Link cũ techhomes.vn → trang mới (301) để giữ thứ hạng Google. Bảng redirects nạp lại mỗi 5 phút.
let table: Map<string, string> | null = null
let loadedAt = 0

export default defineEventHandler(async event => {
  if (event.method !== 'GET') return
  const path = event.path.split('?')[0]!.replace(/\/+$/, '') || '/'
  if (path.startsWith('/api/') || path.startsWith('/_nuxt/') || path.startsWith('/img/') || path.includes('.')) return
  if (!table || Date.now() - loadedAt > 300_000) {
    const rows = await useDb()<{ fromPath: string; toPath: string }[]>`SELECT from_path, to_path FROM redirects`
    table = new Map(rows.map(r => [r.fromPath.replace(/\/+$/, '') || '/', r.toPath]))
    loadedAt = Date.now()
  }
  const to = table.get(path)
  if (!to) return
  useDb()`UPDATE redirects SET hits = hits + 1 WHERE from_path = ${path}`.catch(() => {})
  return sendRedirect(event, to, 301)
})
