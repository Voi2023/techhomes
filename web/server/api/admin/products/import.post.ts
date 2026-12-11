// Nhập sản phẩm từ Excel (trình duyệt đã đọc file thành các ô). apply=false: chỉ xem trước; apply=true: ghi các dòng đúng.
// Mỗi lần gọi đều đối chiếu lại với dữ liệu lúc đó, nên xem trước rồi mới ghi vẫn an toàn khi có người sửa xen giữa.
import { z } from 'zod'
import { clearCatalogCache } from '../../catalog.get'
import { dbError } from './index.post'

const Cell = z.union([z.string().max(10_000), z.number(), z.boolean()])
const Body = z.object({
  apply: z.boolean(),
  file: z.string().max(200).default(''),
  rows: z.array(z.object({ line: z.number().int().positive(), cells: z.partialRecord(z.enum(SHEET_KEYS), Cell) }))
    .min(1, 'File không có dòng sản phẩm nào').max(SHEET_MAX_ROWS, `Mỗi lần nhập tối đa ${SHEET_MAX_ROWS.toLocaleString('vi-VN')} dòng`),
})
const CHUNK = 500
const SAMPLE = 100

export default defineEventHandler(async event => {
  requirePerm(event, 'products.write')
  const body = await readValid(event, Body)
  const sql = useDb()
  const [categories, existing] = await Promise.all([
    sql<{ slug: string; name: string }[]>`SELECT slug, name FROM categories`,
    sql<(SheetRow & { id: number })[]>`SELECT id, code, name, brand, category, type, model, price, old_price, slug, visible, is_new, images, specs FROM products`,
  ])
  const plan = planImport(body.rows, categories, existing)

  if (body.apply && (plan.creates.length || plan.updates.length)) {
    await sql.begin(async tx => {
      for (let i = 0; i < plan.creates.length; i += CHUNK) {
        const rows = plan.creates.slice(i, i + CHUNK).map(({ line: _, ...p }) => ({ ...p, images: tx.json(p.images), specs: tx.json(p.specs as never) }))
        await tx`INSERT INTO products ${tx(rows)}`
      }
      // ponytail: mỗi dòng sửa một UPDATE (10.000 dòng ~ vài giây); gộp UPDATE … FROM (VALUES …) nếu thấy chậm.
      for (const u of plan.updates) {
        const set: Record<string, unknown> = { ...u.set }
        if (u.set.images) set.images = tx.json(u.set.images)
        if (u.set.specs) set.specs = tx.json(u.set.specs as never)
        await tx`UPDATE products SET ${tx(set)} WHERE id = ${u.id}`
      }
    }).catch(dbError)
    await audit(event, 'product.import', body.file || null,
      { create: plan.creates.length, update: plan.updates.length, same: plan.same, errors: plan.errors.length, fields: plan.fields })
    await clearCatalogCache()
  }

  return {
    applied: body.apply,
    total: body.rows.length, create: plan.creates.length, update: plan.updates.length, same: plan.same,
    fields: plan.fields, errors: plan.errors,
    newSample: plan.creates.slice(0, SAMPLE).map(p => ({ line: p.line, code: p.code, name: p.name, price: p.price, visible: p.visible })),
    updateSample: plan.updates.slice(0, SAMPLE).map(({ line, code, name, set, before }) => ({ line, code, name, set, before })),
  }
})
