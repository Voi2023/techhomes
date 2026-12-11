import { z } from 'zod'

// Hộp yêu cầu: báo giá / gọi lại / đăng ký thợ-đại lý, mới nhất trước, 30 dòng một trang.
const PAGE_SIZE = 30
const Query = z.object({
  kind: z.enum(['quote', 'callback', 'register']).default('quote'),
  status: z.enum(['new', 'contacted', 'done', 'dropped']).optional(),
  page: z.coerce.number().int().min(1).max(10_000).default(1),
})

export default defineEventHandler(async event => {
  const q = Query.safeParse(getQuery(event))
  if (!q.success) throw createError({ statusCode: 400, statusMessage: 'Bộ lọc không hợp lệ' })
  const { kind, status, page } = q.data
  const sql = useDb()
  const where = sql`l.kind = ${kind} ${status ? sql`AND l.status = ${status}` : sql``}`
  const [rows, [c]] = await Promise.all([
    sql`SELECT l.id, l.created_at, l.kind, l.name, l.phone, l.who, l.note, l.product_code, l.call_when, l.status,
        l.staff_note, l.handled_at, a.name AS handler_name, p.slug AS product_slug, p.name AS product_name
      FROM leads l
      LEFT JOIN admin_users a ON a.id = l.handled_by
      LEFT JOIN products p ON p.code = l.product_code
      WHERE ${where}
      ORDER BY l.created_at DESC, l.id DESC
      LIMIT ${PAGE_SIZE} OFFSET ${(page - 1) * PAGE_SIZE}`,
    sql<{ total: number }[]>`SELECT count(*)::int AS total FROM leads l WHERE ${where}`,
  ])
  return { rows, total: c!.total, pageSize: PAGE_SIZE }
})
