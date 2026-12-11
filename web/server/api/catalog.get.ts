// Danh mục, loại hàng và thương hiệu cho menu, trang chủ.
export default defineCachedEventHandler(async () => {
  const sql = useDb()
  const [categories, types, brands] = await Promise.all([
    sql<Category[]>`SELECT slug, name, note, image, image_fit FROM categories ORDER BY sort`,
    sql<{ category: string; type: string }[]>`SELECT DISTINCT category, type FROM products WHERE visible ORDER BY type`,
    sql<{ brand: string }[]>`SELECT brand FROM products WHERE visible GROUP BY brand ORDER BY count(*) DESC`,
  ])
  return {
    categories: categories.map(c => ({ ...c, types: types.filter(t => t.category === c.slug).map(t => t.type) })),
    brands: brands.map(b => b.brand),
  }
}, { maxAge: 300, name: 'catalog' })

/** Xoá bản cache để website thấy ngay thay đổi sản phẩm từ trang quản trị. */
export async function clearCatalogCache(): Promise<void> {
  const cache = useStorage('cache')
  await Promise.all((await cache.getKeys('nitro:handlers:catalog')).map(k => cache.removeItem(k)))
}
