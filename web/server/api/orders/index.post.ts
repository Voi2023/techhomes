// Đặt hàng: giá, phí lắp tính lại ở server từ database — không tin số tiền trình duyệt gửi lên.
export default defineEventHandler(async event => {
  rateLimit(event, 'order', 5)
  const o = await readValid(event, OrderInput)
  const area = AREAS.find(a => a.k === o.area)!
  if (o.pay === 'cod' && !area.hcm) throw createError({ statusCode: 400, statusMessage: 'Tiền mặt khi nhận chỉ áp dụng trong TP.HCM.' })

  const sql = useDb()
  const ids = [...new Set(o.items.map(i => i.id))]
  const rows = await sql<Product[]>`SELECT ${sql(PRODUCT_COLS)} FROM products WHERE visible AND id IN ${sql(ids)}`
  if (rows.length !== ids.length) throw createError({ statusCode: 409, statusMessage: 'Có sản phẩm trong giỏ không còn bán. Tải lại giỏ hàng.' })
  const byId = new Map(rows.map(p => [p.id, p]))
  const qty = new Map<number, number>()
  for (const i of o.items) qty.set(i.id, Math.min(99, (qty.get(i.id) ?? 0) + i.qty))
  const lines = [...qty].map(([id, q]) => ({ p: byId.get(id)!, q }))
  const subtotal = lines.reduce((s, l) => s + l.p.price * l.q, 0)

  let install = null
  let installFeeTotal = 0
  if (o.install) {
    if (o.install.date < tomorrowVN()) throw createError({ statusCode: 400, statusMessage: 'Ngày lắp chọn từ ngày mai trở đi.' })
    const insLines = lines.filter(l => o.install!.ids.includes(l.p.id) && installFee(l.p) > 0)
      .map(l => ({ id: l.p.id, name: l.p.name, qty: l.q, fee: installFee(l.p) * l.q }))
    if (!insLines.length) throw createError({ statusCode: 400, statusMessage: 'Chọn ít nhất một sản phẩm cần lắp.' })
    installFeeTotal = insLines.reduce((s, l) => s + l.fee, 0)
    install = { lines: insLines, date: o.install.date, slot: o.install.slot, address: o.address, status: 'Chờ xếp lịch' }
  }

  const status = o.pay === 'bank' ? 'bank-wait' : 'new'
  const order = {
    status, pay: o.pay, name: o.name, phone: o.phone, email: o.email || null, area: o.area, address: o.address, note: o.note || null,
    invoice: o.invoice ? sql.json(o.invoice) : null, subtotal, installFee: installFeeTotal, total: subtotal + installFeeTotal,
    install: install ? sql.json(install) : null, consentAt: new Date(),
  }
  for (let attempt = 0; ; attempt++) {
    const id = docId('TH')
    try {
      await sql.begin(async tx => {
        await tx`INSERT INTO orders ${tx({ id, ...order })}`
        await tx`INSERT INTO order_items ${tx(lines.map(l => ({ orderId: id, productId: l.p.id, code: l.p.code, name: l.p.name, price: l.p.price, qty: l.q })))}`
      })
      await notifyTelegram(`🛒 Đơn mới ${id} · ${money(order.total)} · ${PAY_NAME[o.pay]}\n${o.name} · ${o.phone}\n${lines.map(l => `${l.p.code} × ${l.q}`).join(', ')}${install ? '\n🔧 Có đặt lắp đặt ' + install.date : ''}`)
      return { id, phone: o.phone }
    } catch (error: unknown) {
      const dup = typeof error === 'object' && error !== null && 'code' in error && error.code === '23505'
      if (!dup || attempt >= 4) throw error
    }
  }
})
