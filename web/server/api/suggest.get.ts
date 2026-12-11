// Gợi ý khi gõ ô tìm kiếm: 6 mã khớp nhất.
export default defineEventHandler(async event => {
  const q = String(getQuery(event).q ?? '').slice(0, 100)
  if (q.trim().length < 2) return []
  const sql = useDb()
  return sql<Pick<Product, 'slug' | 'name' | 'brand' | 'code' | 'images'>[]>`SELECT slug, name, brand, code, images FROM products
    WHERE visible AND ${searchWhere(sql, q)} ORDER BY sold_count DESC, id LIMIT 6`
})
