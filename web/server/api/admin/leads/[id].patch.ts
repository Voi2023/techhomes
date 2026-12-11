import { z } from 'zod'

// Đổi trạng thái / ghi chú xử lý một yêu cầu. Ghi người xử lý + nhật ký.
const Id = z.coerce.number().int().positive()
const Body = z.object({
  status: z.enum(['new', 'contacted', 'done', 'dropped']).optional(),
  staffNote: z.string().trim().max(2000).optional(),
}).refine(b => b.status !== undefined || b.staffNote !== undefined, { message: 'Không có gì để lưu' })

export default defineEventHandler(async event => {
  const a = requirePerm(event, 'leads.write')
  const id = Id.safeParse(getRouterParam(event, 'id'))
  if (!id.success) throw createError({ statusCode: 400, statusMessage: 'Mã yêu cầu không hợp lệ' })
  const b = await readValid(event, Body)
  const sql = useDb()
  const set: Record<string, string | null> = {}
  if (b.status) set.status = b.status
  if (b.staffNote !== undefined) set.staffNote = b.staffNote || null
  // Tự nối với chính bảng để lấy trạng thái cũ cho nhật ký.
  const [r] = await sql<{ fromStatus: string; status: string; staffNote: string | null; handledAt: Date }[]>`
    UPDATE leads l SET ${sql(set)}, handled_by = ${a.id}, handled_at = now()
    FROM leads o WHERE o.id = l.id AND l.id = ${id.data}
    RETURNING o.status AS from_status, l.status, l.staff_note, l.handled_at`
  if (!r) throw createError({ statusCode: 404, statusMessage: 'Không tìm thấy yêu cầu' })
  await audit(event, 'lead.update', String(id.data), { ...b, from: r.fromStatus })
  return { status: r.status, staffNote: r.staffNote, handledAt: r.handledAt, handlerName: a.name }
})
