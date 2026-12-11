import { z } from 'zod'

// Điều phối: Chờ xếp lịch → Đã xếp lịch (tên thợ, ngày, buổi; sửa lại được) → Đã lắp.
// 'Đã huỷ' chỉ do huỷ đơn đặt (xem orders/[id].patch.ts). UPDATE có điều kiện theo trạng thái lắp hiện tại.
const FROM: Record<string, string[]> = {
  'Đã xếp lịch': ['Chờ xếp lịch', 'Đã xếp lịch'],
  'Đã lắp': ['Đã xếp lịch'],
}
const Body = z.discriminatedUnion('status', [
  z.object({ status: z.literal('Đã xếp lịch'), tech: z.string().trim().min(2).max(100), date: z.iso.date(), slot: z.enum(SLOTS) }).strict(),
  z.object({ status: z.literal('Đã lắp') }).strict(),
])

export default defineEventHandler(async event => {
  requirePerm(event, 'install.write')
  const b = await readValid(event, Body)
  const sql = useDb()
  const [cur] = await sql<{ id: string; status: string; ins: string | null }[]>`
    SELECT id, status, install->>'status' AS ins FROM orders WHERE id = ${getRouterParam(event, 'id') ?? ''}`
  if (!cur?.ins) throw createError({ statusCode: 404, statusMessage: 'Không thấy lịch lắp của đơn này.' })
  if (cur.status === 'cancel') throw createError({ statusCode: 409, statusMessage: 'Đơn đã huỷ, không xếp lịch lắp được.' })
  const from = FROM[b.status]!
  if (!from.includes(cur.ins)) throw createError({ statusCode: 409, statusMessage: `Lịch lắp đang "${cur.ins}", không chuyển sang "${b.status}" được.` })
  const done = await sql`UPDATE orders SET install = install || ${sql.json(b)}::jsonb
    WHERE id = ${cur.id} AND status <> 'cancel' AND install->>'status' = ANY(${from}) RETURNING id`
  if (!done.length) throw createError({ statusCode: 409, statusMessage: 'Lịch lắp vừa được người khác cập nhật. Tải lại trang rồi thử lại.' })
  await audit(event, 'install.update', cur.id, { from: cur.ins, ...b })
  return { ok: true }
})
