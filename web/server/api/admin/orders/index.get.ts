import { z } from 'zod'

// Danh sách đơn: lọc trạng thái, tìm mã/tên/SĐT, 30 dòng một trang. Kèm số đơn theo từng trạng thái cho các tab.
const PAGE_SIZE = 30
const Query = z.object({
  status: z.enum(['new', 'bank-wait', 'paid', 'confirmed', 'shipping', 'done', 'cancel']).optional(),
  q: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).max(10_000).default(1),
})

export default defineEventHandler(async event => {
  requirePerm(event, 'orders.view')
  const r = Query.safeParse(getQuery(event))
  if (!r.success) throw createError({ statusCode: 400, statusMessage: 'Bộ lọc không hợp lệ' })
  const { status, q, page } = r.data
  const sql = useDb()
  const like = q ? `%${likeEscape(q)}%` : null
  const digits = q ? cleanPhone(q) : ''
  const search = like
    ? sql`AND (o.id ILIKE ${like} OR unaccent_immutable(lower(o.name)) LIKE unaccent_immutable(lower(${like}))
        ${/^\d{3,}$/.test(digits) ? sql`OR o.phone LIKE ${`%${digits}%`}` : sql``})`
    : sql``
  const where = sql`WHERE true ${search} ${status ? sql`AND o.status = ${status}` : sql``}`
  const [rows, [c], counts] = await Promise.all([
    sql`SELECT o.id, o.created_at, o.name, o.phone, o.total, o.pay, o.status, o.install->>'status' AS install_status,
        (SELECT string_agg(i.name || CASE WHEN i.qty > 1 THEN ' × ' || i.qty ELSE '' END, ', ' ORDER BY i.name)
          FROM order_items i WHERE i.order_id = o.id) AS items
      FROM orders o ${where}
      ORDER BY o.created_at DESC, o.id DESC
      LIMIT ${PAGE_SIZE} OFFSET ${(page - 1) * PAGE_SIZE}`,
    sql<{ total: number }[]>`SELECT count(*)::int AS total FROM orders o ${where}`,
    sql<{ status: string; n: number }[]>`SELECT o.status, count(*)::int AS n FROM orders o WHERE true ${search} GROUP BY o.status`,
  ])
  return { rows, total: c!.total, pageSize: PAGE_SIZE, counts: Object.fromEntries(counts.map(x => [x.status, x.n])) as Record<string, number> }
})
