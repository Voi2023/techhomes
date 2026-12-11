import { z } from 'zod'

// Danh sách khiếu nại. Quá hạn: cùng luật với summary.get.ts (Đ31: tiếp nhận 03 ngày làm việc, Đ57: thương lượng 07 ngày).
const PAGE_SIZE = 30
const Query = z.object({
  status: z.enum(['new', 'acked', 'resolved']).optional(),
  page: z.coerce.number().int().min(1).max(10_000).default(1),
})

export default defineEventHandler(async event => {
  const q = Query.safeParse(getQuery(event))
  if (!q.success) throw createError({ statusCode: 400, statusMessage: 'Bộ lọc không hợp lệ' })
  const { status, page } = q.data
  const sql = useDb()
  const where = status ? sql`WHERE c.status = ${status}` : sql``
  const [rows, [n]] = await Promise.all([
    sql`SELECT c.id, c.created_at, c.order_id, c.type, c.name, c.phone, c.content, c.status, c.staff_note, c.handled_at,
        c.ack_by::text AS ack_by, c.negotiate_by::text AS negotiate_by, a.name AS handler_name,
        (c.status = 'new' AND c.ack_by < CURRENT_DATE) AS ack_late,
        (c.status <> 'resolved' AND c.negotiate_by < CURRENT_DATE) AS negotiate_late
      FROM complaints c LEFT JOIN admin_users a ON a.id = c.handled_by
      ${where}
      ORDER BY c.created_at DESC, c.id DESC
      LIMIT ${PAGE_SIZE} OFFSET ${(page - 1) * PAGE_SIZE}`,
    sql<{ total: number }[]>`SELECT count(*)::int AS total FROM complaints c ${where}`,
  ])
  return { rows, total: n!.total, pageSize: PAGE_SIZE }
})
