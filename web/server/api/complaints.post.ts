// Khiếu nại. Luật BVQLNTD 2023: xác nhận tiếp nhận trong 03 ngày làm việc (Đ31), thương lượng trong 07 ngày làm việc (Đ57).
export default defineEventHandler(async event => {
  rateLimit(event, 'complaint', 3)
  const c = await readValid(event, ComplaintInput)
  const sql = useDb()
  let orderId: string | null = null
  if (c.orderId) {
    const [o] = await sql`SELECT id FROM orders WHERE upper(id) = upper(${c.orderId}) AND phone = ${c.phone}`
    orderId = o?.id ?? null
  }
  const now = new Date()
  const row = { id: docId('KN'), orderId, type: c.type, name: c.name, phone: c.phone, content: c.content,
    ackBy: addWorkdays(now, 3), negotiateBy: addWorkdays(now, 7) }
  await sql`INSERT INTO complaints ${sql(row)}`
  await notifyTelegram(`⚠️ Khiếu nại ${row.id} · ${c.type} · ${c.name} · ${c.phone}${orderId ? ' · đơn ' + orderId : ''}`)
  return { id: row.id, ackBy: row.ackBy, negotiateBy: row.negotiateBy }
})
