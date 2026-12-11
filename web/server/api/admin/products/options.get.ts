// Danh mục, loại, thương hiệu (gồm cả hàng đang ẩn) cho bộ lọc và form sản phẩm.
export default defineEventHandler(async () => {
  const sql = useDb()
  const [categories, types, brands] = await Promise.all([
    sql<{ slug: string; name: string }[]>`SELECT slug, name FROM categories ORDER BY sort`,
    sql<{ category: string; type: string }[]>`SELECT DISTINCT category, type FROM products ORDER BY type`,
    sql<{ brand: string }[]>`SELECT DISTINCT brand FROM products ORDER BY brand`,
  ])
  return { categories, types, brands: brands.map(b => b.brand) }
})
