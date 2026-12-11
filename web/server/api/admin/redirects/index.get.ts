// Bảng chuyển hướng 301: tìm theo link cũ/mới, 50 dòng/trang, nhiều lượt truy cập lên trước.
import { z } from 'zod'

const PAGE = 50
const Query = z.object({
  q: z.string().max(200).optional(),
  page: z.coerce.number().int().min(1).max(1000).default(1),
})

export default defineEventHandler(async event => {
  const r = Query.safeParse(getQuery(event))
  if (!r.success) throw createError({ statusCode: 400, statusMessage: 'Bộ lọc chưa đúng' })
  const sql = useDb()
  const q = r.data.q?.trim()
  const where = q ? sql`from_path ILIKE ${'%' + likeEscape(q) + '%'} OR to_path ILIKE ${'%' + likeEscape(q) + '%'}` : sql`TRUE`
  const [items, [count]] = await Promise.all([
    sql<{ fromPath: string; toPath: string; hits: number }[]>`SELECT from_path, to_path, hits FROM redirects WHERE ${where}
      ORDER BY hits DESC, from_path LIMIT ${PAGE} OFFSET ${(r.data.page - 1) * PAGE}`,
    sql<{ total: number }[]>`SELECT count(*)::int AS total FROM redirects WHERE ${where}`,
  ])
  return { items, total: count?.total ?? 0, pageSize: PAGE }
})
