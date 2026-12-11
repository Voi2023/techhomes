// Chi tiết đơn cho quản trị: hàng, khách, lắp đặt, ghi chú nội bộ và nhật ký thao tác trên đơn.
export default defineEventHandler(async event => {
  requirePerm(event, 'orders.view')
  const id = getRouterParam(event, 'id') ?? ''
  const sql = useDb()
  const [o] = await sql<(OrderRow & { email: string | null; staffNote: string | null })[]>`
    SELECT id, created_at, status, pay, name, phone, email, area, address, note, invoice, subtotal, install_fee, total, install, staff_note
    FROM orders WHERE id = ${id}`
  if (!o) throw createError({ statusCode: 404, statusMessage: 'Không thấy đơn này.' })
  const [items, log] = await Promise.all([
    sql<OrderItemRow[]>`SELECT i.product_id AS id, i.code, i.name, i.price, i.qty, p.slug, p.images, p.type, p.category
      FROM order_items i JOIN products p ON p.id = i.product_id WHERE i.order_id = ${o.id} ORDER BY i.name`,
    sql<{ id: number; at: Date; who: string | null; action: string; detail: Record<string, string> | null }[]>`
      SELECT a.id, a.at, coalesce(u.name, a.email) AS who, a.action, a.detail
      FROM audit_log a LEFT JOIN admin_users u ON u.id = a.user_id WHERE a.target = ${o.id} ORDER BY a.id`,
  ])
  return { ...o, items, log }
})
