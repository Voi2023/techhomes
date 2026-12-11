// Một sản phẩm cho form sửa (kể cả đang ẩn).
export default defineEventHandler(async event => {
  const id = Number(getRouterParam(event, 'id'))
  const sql = useDb()
  const [p] = Number.isInteger(id) && id > 0
    ? await sql<(Product & { visible: boolean })[]>`SELECT ${sql([...PRODUCT_COLS, 'visible'])} FROM products WHERE id = ${id}`
    : []
  if (!p) throw createError({ statusCode: 404, statusMessage: 'Không tìm thấy sản phẩm' })
  return p
})
