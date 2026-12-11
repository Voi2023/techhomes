// Sửa sản phẩm (gửi trường nào sửa trường đó). Nhật ký ghi trường đổi: [cũ, mới].
import { clearCatalogCache } from '../../catalog.get'
import { checkCodeFree, checkPrices, dbError, ProductBody, type ProductInput } from './index.post'

export default defineEventHandler(async event => {
  requirePerm(event, 'products.write')
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isInteger(id) || id < 1) throw createError({ statusCode: 404, statusMessage: 'Không tìm thấy sản phẩm' })
  const body = await readValid(event, ProductBody.partial())
  const sql = useDb()
  const [cur] = await sql<(ProductInput & { id: number })[]>`SELECT ${sql([...PRODUCT_COLS, 'visible'])} FROM products WHERE id = ${id}`
  if (!cur) throw createError({ statusCode: 404, statusMessage: 'Không tìm thấy sản phẩm' })

  const keys = (Object.keys(body) as (keyof ProductInput)[]).filter(k => JSON.stringify(body[k]) !== JSON.stringify(cur[k]))
  if (!keys.length) return { id, changed: 0 }
  const next = { ...cur, ...body }
  checkPrices(next.price, next.oldPrice)
  if (keys.includes('code')) await checkCodeFree(next.code, id)

  const set = Object.fromEntries(keys.map(k => [k, k === 'specs' ? sql.json(next.specs as never) : next[k]]))
  await sql`UPDATE products SET ${sql(set)} WHERE id = ${id}`.catch(dbError)
  await audit(event, 'product.update', cur.code, Object.fromEntries(keys.map(k => [k, [cur[k], next[k]]])))
  await clearCatalogCache()
  return { id, changed: keys.length }
})
