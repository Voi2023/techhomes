import { z } from 'zod'

// Đổi trạng thái đơn hoặc sửa ghi chú nội bộ. Trạng thái chỉ đi theo ORDER_NEXT (shared/utils/shop.ts); UPDATE có điều kiện để hai người bấm cùng lúc không đè nhau.
const Body = z.union([
  z.object({ status: z.enum(['confirmed', 'paid', 'shipping', 'done', 'cancel']), reason: z.string().trim().max(500).optional() }).strict(),
  z.object({ staffNote: z.string().trim().max(2000) }).strict(),
])

export default defineEventHandler(async event => {
  requirePerm(event, 'orders.write')
  const b = await readValid(event, Body)
  const sql = useDb()
  const [cur] = await sql<{ id: string; status: string }[]>`SELECT id, status FROM orders WHERE id = ${getRouterParam(event, 'id') ?? ''}`
  if (!cur) throw createError({ statusCode: 404, statusMessage: 'Không thấy đơn này.' })

  if ('staffNote' in b) {
    await sql`UPDATE orders SET staff_note = ${b.staffNote || null} WHERE id = ${cur.id}`
    await audit(event, 'order.note', cur.id, { note: b.staffNote })
    return { ok: true }
  }

  const to = b.status
  if (to === 'cancel' && (b.reason?.length ?? 0) < 3) throw createError({ statusCode: 400, statusMessage: 'Nhập lý do huỷ đơn.' })
  const from = Object.keys(ORDER_NEXT).filter(s => ORDER_NEXT[s]!.includes(to))
  const label = (s: string): string => ORDER_STATUS[s]?.[1] ?? s
  if (!from.includes(cur.status)) throw createError({ statusCode: 409, statusMessage: `Đơn đang "${label(cur.status)}", không chuyển sang "${label(to)}" được.` })
  const done = await sql`UPDATE orders SET status = ${to}
      ${to === 'cancel' ? sql`, install = CASE WHEN install IS NULL THEN NULL ELSE jsonb_set(install, '{status}', '"Đã huỷ"') END` : sql``}
    WHERE id = ${cur.id} AND status = ANY(${from}) RETURNING id`
  if (!done.length) throw createError({ statusCode: 409, statusMessage: 'Đơn vừa được người khác cập nhật. Tải lại trang rồi thử lại.' })
  await audit(event, 'order.status', cur.id, { from: cur.status, to, ...(b.reason ? { reason: b.reason } : {}) })
  return { ok: true }
})
