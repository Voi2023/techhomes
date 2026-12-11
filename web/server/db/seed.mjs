// Nạp dữ liệu mẫu (prototype). Chạy lại được: trùng slug/code thì cập nhật.
// Dữ liệu thật ~10.000 mã nhập bằng công cụ nhập Excel (GĐ1 tuần 4), không commit file giá vào git.
import { readFile } from 'node:fs/promises'
import postgres from 'postgres'

const url = process.env.DATABASE_URL || process.env.NUXT_DATABASE_URL
if (!url) throw new Error('Thiếu DATABASE_URL')
const sql = postgres(url, { onnotice: () => {} })
const { categories, products } = JSON.parse(await readFile(new URL('./seed.json', import.meta.url), 'utf8'))

await sql.begin(async tx => {
  for (const c of categories) {
    await tx`INSERT INTO categories ${tx(c)} ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, note = EXCLUDED.note, image = EXCLUDED.image, image_fit = EXCLUDED.image_fit, sort = EXCLUDED.sort`
  }
  for (const p of products) {
    const row = { ...p, images: tx.json(p.images), specs: tx.json(p.specs) }
    await tx`INSERT INTO products ${tx(row)} ON CONFLICT (code) DO UPDATE SET slug = EXCLUDED.slug, name = EXCLUDED.name, brand = EXCLUDED.brand,
      category = EXCLUDED.category, type = EXCLUDED.type, model = EXCLUDED.model, price = EXCLUDED.price, old_price = EXCLUDED.old_price,
      is_new = EXCLUDED.is_new, images = EXCLUDED.images, specs = EXCLUDED.specs`
  }
  // Ví dụ link cũ techhomes.vn → trang mới (bảng thật nhập Excel ở Quản trị · Nội dung)
  await tx`INSERT INTO redirects (from_path, to_path) VALUES ('/bep-tu-hafele', '/danh-muc/thiet-bi-bep?t=B%E1%BA%BFp%20t%E1%BB%AB'), ('/tay-nang-blum', '/danh-muc/phu-kien-tu-bep?b=Blum') ON CONFLICT DO NOTHING`
})
process.stdout.write(`seeded ${categories.length} categories, ${products.length} products\n`)
await sql.end()
