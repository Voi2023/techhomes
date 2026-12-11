// Toàn bộ sản phẩm theo cột file mẫu, để trình duyệt ghi ra Excel (sửa rồi nhập lại được).
export default defineEventHandler(async () => {
  const sql = useDb()
  const [categories, rows] = await Promise.all([
    sql<{ slug: string; name: string }[]>`SELECT slug, name FROM categories`,
    sql<SheetRow[]>`SELECT code, name, brand, category, type, model, price, old_price, slug, visible, is_new, images, specs FROM products ORDER BY id`,
  ])
  const catName = new Map(categories.map(c => [c.slug, c.name]))
  return rows.map(p => toSheetCells(p, catName.get(p.category) ?? p.category))
})
