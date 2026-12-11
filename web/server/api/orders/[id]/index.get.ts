export default defineEventHandler(async event => {
  rateLimit(event, 'order-lookup', 20)
  const phone = String(getQuery(event).phone ?? '')
  if (!PHONE_RE.test(cleanPhone(phone))) throw createError({ statusCode: 400, statusMessage: 'Nhập số điện thoại đặt hàng.' })
  return findOrder(getRouterParam(event, 'id') ?? '', phone)
})
