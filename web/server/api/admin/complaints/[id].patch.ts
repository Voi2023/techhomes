import { z } from 'zod'

// Khiếu nại: mới → đã tiếp nhận → đã giải quyết, kèm ghi chú xử lý. Ghi người xử lý + nhật ký.
const Id = z.string().regex(/^KN\d{6}-\d{4}$/)
const Body = z.object({
  status: z.enum(['new', 'acked', 'resolved']).optional(),
  staffNote: z.string().trim().max(3000).optional(),
}).refine(b => b.status !== undefined || b.staffNote !== undefined, { message: 'Không có gì để lưu' })

export default defineEventHandler(async event => {
  const a = requirePerm(event, 'complaints.write')
  const id = Id.safeParse(getRouterParam(event, 'id'))
  if (!id.success) throw createError({ statusCode: 400, statusMessage: 'Mã khiếu nại không hợp lệ' })
  const b = await readValid(event, Body)
  const sql = useDb()
  const set: Record<string, string | null> = {}
  if (b.status) set.status = b.status
  if (b.staffNote !== undefined) set.staffNote = b.staffNote || null
  const [r] = await sql<{ fromStatus: string; status: string; staffNote: string | null; handledAt: Date; ackLate: boolean; negotiateLate: boolean }[]>`
    UPDATE complaints c SET ${sql(set)}, handled_by = ${a.id}, handled_at = now()
    FROM complaints o WHERE o.id = c.id AND c.id = ${id.data}
    RETURNING o.status AS from_status, c.status, c.staff_note, c.handled_at,
      (c.status = 'new' AND c.ack_by < CURRENT_DATE) AS ack_late,
      (c.status <> 'resolved' AND c.negotiate_by < CURRENT_DATE) AS negotiate_late`
  if (!r) throw createError({ statusCode: 404, statusMessage: 'Không tìm thấy khiếu nại' })
  await audit(event, 'complaint.update', id.data, { ...b, from: r.fromStatus })
  const { fromStatus: _from, ...row } = r
  return { ...row, handlerName: a.name }
})
