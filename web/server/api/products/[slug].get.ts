export default defineEventHandler(async event => {
  const slug = getRouterParam(event, 'slug') ?? ''
  const sql = useDb()
  const [p] = await sql<Product[]>`SELECT ${sql(PRODUCT_COLS)} FROM products WHERE slug = ${slug} AND visible`
  if (!p) throw createError({ statusCode: 404, statusMessage: 'Không tìm thấy sản phẩm' })
  const related = await sql<Product[]>`SELECT ${sql(PRODUCT_COLS)} FROM products
    WHERE visible AND category = ${p.category} AND id <> ${p.id} ORDER BY (type = ${p.type}) DESC, sold_count DESC, id LIMIT 4`
  return { product: p, related }
})
