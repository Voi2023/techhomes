// Thêm sản phẩm. Schema và kiểm tra dùng chung với [id].patch.ts.
import { z } from 'zod'
import { clearCatalogCache } from '../../catalog.get'

const MAX_PRICE = 10_000_000_000
const text = (label: string, max: number, min = 1) =>
  z.string({ error: `Nhập ${label}` }).trim().min(min, `Nhập ${label}${min > 1 ? ` (tối thiểu ${min} ký tự)` : ''}`).max(max, `${label} tối đa ${max} ký tự`)
const money = (label: string) =>
  z.number({ error: `${label} phải là số` }).int(`${label} phải là số nguyên đồng`).positive(`${label} phải lớn hơn 0`).max(MAX_PRICE, `${label} quá lớn`)

export const ProductBody = z.object({
  name: text('tên sản phẩm', 200, 3),
  slug: text('đường dẫn', 120).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Đường dẫn chỉ gồm chữ thường không dấu, số và dấu gạch ngang'),
  code: text('mã hàng', 40, 2),
  brand: text('thương hiệu', 60),
  category: text('danh mục', 60),
  type: text('loại hàng', 100),
  model: z.string().trim().max(100, 'Model tối đa 100 ký tự'),
  price: money('Giá bán'),
  oldPrice: money('Giá cũ').nullable(),
  isNew: z.boolean(),
  visible: z.boolean(),
  specs: z.array(z.tuple([text('tên thông số', 80), text('giá trị thông số', 300)])).max(40, 'Tối đa 40 dòng thông số'),
})
export type ProductInput = z.infer<typeof ProductBody>

/** Giá cũ phải lớn hơn giá bán (ràng buộc CHECK của bảng products). */
export function checkPrices(price: number, oldPrice: number | null): void {
  if (oldPrice !== null && oldPrice <= price) throw createError({ statusCode: 400, statusMessage: 'Giá cũ phải lớn hơn giá bán (hoặc để trống).' })
}

/** Mã trùng cả khi khác dấu chấm: 538.01.111 = 53801111. */
export async function checkCodeFree(code: string, exceptId = 0): Promise<void> {
  const [dup] = await useDb()<{ code: string }[]>`SELECT code FROM products
    WHERE sku_plain = lower(regexp_replace(${code}, '[^0-9A-Za-z]', '', 'g')) AND id <> ${exceptId} LIMIT 1`
  if (dup) throw createError({ statusCode: 409, statusMessage: dup.code === code ? `Mã hàng ${code} đã có.` : `Mã hàng ${code} trùng với sản phẩm mã ${dup.code}.` })
}

/** Lỗi ràng buộc từ PostgreSQL → thông báo tiếng Việt. */
export function dbError(e: unknown): never {
  const { code, constraint_name: c } = (e ?? {}) as { code?: string; constraint_name?: string }
  if (code === '23505') throw createError({ statusCode: 409, statusMessage: c === 'products_slug_key' ? 'Đường dẫn này đã có sản phẩm khác dùng.' : 'Mã hàng này đã có.' })
  if (code === '23503') throw createError({ statusCode: 400, statusMessage: 'Danh mục không tồn tại.' })
  if (code === '23514') throw createError({ statusCode: 400, statusMessage: 'Giá chưa hợp lệ: giá bán > 0, giá cũ lớn hơn giá bán.' })
  throw e
}

export default defineEventHandler(async event => {
  requirePerm(event, 'products.write')
  const b = await readValid(event, ProductBody)
  checkPrices(b.price, b.oldPrice)
  await checkCodeFree(b.code)
  const sql = useDb()
  const [row] = await sql<{ id: number }[]>`INSERT INTO products ${sql({ ...b, specs: sql.json(b.specs) })} RETURNING id`.catch(dbError)
  await audit(event, 'product.create', b.code, { id: row!.id, name: b.name, price: b.price, visible: b.visible })
  await clearCatalogCache()
  return { id: row!.id }
})
