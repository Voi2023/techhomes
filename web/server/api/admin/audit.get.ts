import { z } from 'zod'

const Q = z.object({
  q: z.string().trim().max(100).optional(),
  action: z.string().trim().max(40).optional(),
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  page: z.coerce.number().int().min(1).max(1000).default(1),
})
const LIMIT = 50

// Nhật ký thao tác: ai làm gì, lúc nào, từ IP nào. Chỉ đọc.
export default defineEventHandler(async event => {
  requirePerm(event, 'audit.view')
  const f = Q.parse(getQuery(event))
  const sql = useDb()
  const like = f.q ? `%${likeEscape(f.q)}%` : null
  const where = sql`WHERE true
    ${like ? sql`AND (a.email ILIKE ${like} OR a.target ILIKE ${like} OR u.name ILIKE ${like})` : sql``}
    ${f.action ? sql`AND a.action LIKE ${likeEscape(f.action) + '%'}` : sql``}
    ${f.from ? sql`AND a.at >= ${f.from}::date AT TIME ZONE 'Asia/Ho_Chi_Minh'` : sql``}
    ${f.to ? sql`AND a.at < (${f.to}::date + 1) AT TIME ZONE 'Asia/Ho_Chi_Minh'` : sql``}`
  const [items, [count]] = await Promise.all([
    sql<{ id: number; at: string; name: string | null; email: string | null; ip: string | null; action: string; target: string | null; detail: Record<string, unknown> | null }[]>`
      SELECT a.id, a.at, u.name, a.email, a.ip, a.action, a.target, a.detail
      FROM audit_log a LEFT JOIN admin_users u ON u.id = a.user_id ${where}
      ORDER BY a.id DESC LIMIT ${LIMIT} OFFSET ${(f.page - 1) * LIMIT}`,
    sql<{ total: number }[]>`SELECT count(*)::int AS total FROM audit_log a LEFT JOIN admin_users u ON u.id = a.user_id ${where}`,
  ])
  return { items, total: count?.total ?? 0, limit: LIMIT }
})
