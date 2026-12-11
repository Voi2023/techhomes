// Đặt lịch lắp đặt sau khi đã đặt hàng. Yêu cầu vào Lịch lắp đặt, trạng thái Chờ xếp lịch.
export default defineEventHandler(async event => {
  rateLimit(event, 'order-write', 10)
  const b = await readValid(event, LaterInstallInput)
  if (b.date < tomorrowVN()) throw createError({ statusCode: 400, statusMessage: 'Ngày lắp chọn từ ngày mai trở đi.' })
  const o = await findOrder(getRouterParam(event, 'id') ?? '', b.phone)
  if (o.status === 'cancel' || o.install) throw createError({ statusCode: 409, statusMessage: 'Đơn này không đặt thêm lịch lắp được.' })
  const lines = o.items
    .filter(i => b.ids.includes(i.id) && installFee(i) > 0)
    .map(i => ({ id: i.id, name: i.name, qty: i.qty, fee: installFee(i) * i.qty }))
  if (!lines.length) throw createError({ statusCode: 400, statusMessage: 'Chọn ít nhất một sản phẩm cần lắp.' })
  const fee = lines.reduce((s, l) => s + l.fee, 0)
  const install = { lines, date: b.date, slot: b.slot, address: b.address, status: 'Chờ xếp lịch' }
  const sql = useDb()
  await sql`UPDATE orders SET install = ${sql.json(install)}, install_fee = ${fee}, total = subtotal + ${fee} WHERE id = ${o.id} AND install IS NULL`
  await notifyTelegram(`🔧 Đặt lắp đặt đơn ${o.id} · ${b.date} ${b.slot} · ${b.address}`)
  return { ok: true }
})
