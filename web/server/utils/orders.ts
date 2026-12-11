export interface OrderItemRow { id: number; code: string; name: string; price: number; qty: number; slug: string; images: string[]; type: string; category: string }
export interface OrderRow {
  id: string; createdAt: Date; status: string; pay: string; name: string; phone: string; area: string; address: string
  note: string | null; invoice: unknown; subtotal: number; installFee: number; total: number
  install: { lines: { id: number; name: string; qty: number; fee: number }[]; date: string; slot: string; address: string; status: string } | null
}

/** Lấy đơn khi mã đơn + số điện thoại khớp (khách tra cứu không cần tài khoản). */
export async function findOrder(id: string, phone: string): Promise<OrderRow & { items: OrderItemRow[] }> {
  const sql = useDb()
  const [o] = await sql<OrderRow[]>`SELECT id, created_at, status, pay, name, phone, area, address, note, invoice, subtotal, install_fee, total, install
    FROM orders WHERE upper(id) = upper(${id}) AND phone = ${cleanPhone(phone)}`
  if (!o) throw createError({ statusCode: 404, statusMessage: 'Không thấy đơn khớp mã và số điện thoại này.' })
  const items = await sql<OrderItemRow[]>`SELECT i.product_id AS id, i.code, i.name, i.price, i.qty, p.slug, p.images, p.type, p.category
    FROM order_items i JOIN products p ON p.id = i.product_id WHERE i.order_id = ${o.id} ORDER BY i.name`
  return { ...o, items }
}
