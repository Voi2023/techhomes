// Khách tự huỷ khi đơn còn chờ xác nhận / chờ chuyển khoản. Đã xác nhận thì phải gọi hotline.
export default defineEventHandler(async event => {
  rateLimit(event, 'order-write', 10)
  const { phone } = await readValid(event, PhoneInput)
  const o = await findOrder(getRouterParam(event, 'id') ?? '', phone)
  const sql = useDb()
  if (o.status === 'cancel') throw createError({ statusCode: 409, statusMessage: 'Đơn này đã huỷ.' })
  const done = await sql`UPDATE orders SET status = 'cancel',
      install = CASE WHEN install IS NULL THEN NULL ELSE jsonb_set(install, '{status}', '"Đã huỷ"') END
    WHERE id = ${o.id} AND status IN ('new', 'bank-wait') RETURNING id`
  if (!done.length) throw createError({ statusCode: 409, statusMessage: `Đơn đã xác nhận nên không tự huỷ được. Gọi ${COMPANY.phone}.` })
  await notifyTelegram(`❌ Khách huỷ đơn ${o.id} · ${o.name} · ${o.phone}`)
  return { ok: true }
})
