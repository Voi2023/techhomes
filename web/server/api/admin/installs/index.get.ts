import { z } from 'zod'

// Lịch lắp đặt: đơn có lắp đặt, xếp theo ngày + buổi. Kèm số việc theo từng trạng thái cho các tab.
// ponytail: chưa lọc theo tuần, cắt 500 dòng; thêm bộ lọc ngày khi lịch đông.
const LIMIT = 500
const Query = z.object({ status: z.enum(['Chờ xếp lịch', 'Đã xếp lịch', 'Đã lắp', 'Đã huỷ']).optional() })

export default defineEventHandler(async event => {
  requirePerm(event, 'orders.view')
  const r = Query.safeParse(getQuery(event))
  if (!r.success) throw createError({ statusCode: 400, statusMessage: 'Bộ lọc không hợp lệ' })
  const { status } = r.data
  const sql = useDb()
  const [rows, counts] = await Promise.all([
    sql<(Pick<OrderRow, 'id' | 'name' | 'phone' | 'area' | 'status'> & { install: NonNullable<OrderRow['install']> & { tech?: string } })[]>`
      SELECT id, name, phone, area, status, install FROM orders
      WHERE install IS NOT NULL ${status ? sql`AND install->>'status' = ${status}` : sql``}
      ORDER BY install->>'date', install->>'slot', id LIMIT ${LIMIT}`,
    sql<{ status: string; n: number }[]>`SELECT install->>'status' AS status, count(*)::int AS n FROM orders WHERE install IS NOT NULL GROUP BY 1`,
  ])
  return { rows, counts: Object.fromEntries(counts.map(x => [x.status, x.n])) as Record<string, number> }
})
