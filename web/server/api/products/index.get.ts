import { z } from 'zod'

const Query = z.object({
  c: z.string().max(60).optional(),           // danh mục
  q: z.string().max(100).optional(),          // từ khoá hoặc mã hàng
  t: z.string().max(100).optional(),          // loại
  b: z.string().max(60).optional(),           // thương hiệu
  band: z.enum(['lo', 'mid', 'hi']).optional(),
  ins: z.literal('1').optional(),             // chỉ hàng trả góp được
  sort: z.enum(['pop', 'asc', 'desc', 'new']).default('pop'),
  page: z.coerce.number().int().min(1).max(500).default(1),
  limit: z.coerce.number().int().min(1).max(48).default(24),
})

const fmtBand = (v: number): string => (v >= 1e6 ? `${Math.round(v / 1e6)} triệu` : `${Math.round(v / 1e3)} nghìn`)

// Danh sách + bộ lọc. ponytail: đếm bộ lọc bằng GROUP BY trên PostgreSQL — đủ cho ~10.000 mã;
// khi có Meilisearch (docs/specs/05 mục 6) chuyển sang facet của Meilisearch, giữ hàm này làm dự phòng.
export default defineEventHandler(async event => {
  const r = Query.safeParse(getQuery(event))
  if (!r.success) throw createError({ statusCode: 400, statusMessage: 'Bộ lọc chưa đúng' })
  const f = r.data
  const sql = useDb()
  const base = sql`visible ${f.c ? sql`AND category = ${f.c}` : sql``} AND ${searchWhere(sql, f.q ?? '')}`

  const [[cut], types, brands] = await Promise.all([
    sql<{ a: number | null; b: number | null; n: number }[]>`SELECT percentile_disc(1.0/3) WITHIN GROUP (ORDER BY price) AS a,
      percentile_disc(2.0/3) WITHIN GROUP (ORDER BY price) AS b, count(*)::int AS n FROM products WHERE ${base}`,
    sql<{ v: string; n: number }[]>`SELECT type AS v, count(*)::int AS n FROM products WHERE ${base} GROUP BY type ORDER BY n DESC, type`,
    sql<{ v: string; n: number }[]>`SELECT brand AS v, count(*)::int AS n FROM products WHERE ${base} GROUP BY brand ORDER BY n DESC, brand`,
  ])
  const a = cut?.a ?? 0
  const b = cut?.b ?? 0
  const bands = (cut?.n ?? 0) >= 3 && a < b
    ? [{ k: 'lo', l: `Dưới ${fmtBand(a)}` }, { k: 'mid', l: `${fmtBand(a)} – ${fmtBand(b)}` }, { k: 'hi', l: `Từ ${fmtBand(b)}` }]
    : []
  const bandWhere = !bands.length || !f.band ? sql``
    : f.band === 'lo' ? sql`AND price < ${a}` : f.band === 'mid' ? sql`AND price >= ${a} AND price < ${b}` : sql`AND price >= ${b}`

  const where = sql`${base} ${f.t ? sql`AND type = ${f.t}` : sql``} ${f.b ? sql`AND brand = ${f.b}` : sql``}
    ${bandWhere} ${f.ins ? sql`AND price >= ${INS_MIN}` : sql``}`
  const order = { pop: sql`sold_count DESC, id`, asc: sql`price, id`, desc: sql`price DESC, id`, new: sql`is_new DESC, created_at DESC, id` }[f.sort]
  const [items, [count]] = await Promise.all([
    sql<Product[]>`SELECT ${sql(PRODUCT_COLS)} FROM products WHERE ${where} ORDER BY ${order} LIMIT ${f.limit} OFFSET ${(f.page - 1) * f.limit}`,
    sql<{ total: number }[]>`SELECT count(*)::int AS total FROM products WHERE ${where}`,
  ])
  return { items, total: count?.total ?? 0, facets: { types, brands, bands } }
})
