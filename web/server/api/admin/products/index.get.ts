// Danh sách sản phẩm cho quản trị: tìm như website (mã bỏ dấu chấm, tên không dấu), lọc, 30 dòng/trang.
import { z } from 'zod'

const PAGE = 30
const Query = z.object({
  q: z.string().max(100).optional(),
  c: z.string().max(60).optional(),
  t: z.string().max(100).optional(),
  b: z.string().max(60).optional(),
  vis: z.enum(['1', '0']).optional(),
  page: z.coerce.number().int().min(1).max(1000).default(1),
})

export interface AdminProductRow {
  id: number; slug: string; code: string; name: string; brand: string; category: string; type: string
  price: number; oldPrice: number | null; visible: boolean; image: string | null
}

export default defineEventHandler(async event => {
  const r = Query.safeParse(getQuery(event))
  if (!r.success) throw createError({ statusCode: 400, statusMessage: 'Bộ lọc chưa đúng' })
  const f = r.data
  const sql = useDb()
  const where = sql`${searchWhere(sql, f.q ?? '')}
    ${f.c ? sql`AND category = ${f.c}` : sql``} ${f.t ? sql`AND type = ${f.t}` : sql``}
    ${f.b ? sql`AND brand = ${f.b}` : sql``} ${f.vis ? sql`AND visible = ${f.vis === '1'}` : sql``}`
  const [items, [count]] = await Promise.all([
    sql<AdminProductRow[]>`SELECT id, slug, code, name, brand, category, type, price, old_price, visible, images->>0 AS image
      FROM products WHERE ${where} ORDER BY id DESC LIMIT ${PAGE} OFFSET ${(f.page - 1) * PAGE}`,
    sql<{ total: number }[]>`SELECT count(*)::int AS total FROM products WHERE ${where}`,
  ])
  return { items, total: count?.total ?? 0, pageSize: PAGE }
})
