// Tổng quan: doanh số 7 ngày + mã bán chạy 30 ngày. GĐ1 tính theo đơn đặt (chưa huỷ); GĐ2 đổi sang đơn đã xuất kho.
export default defineEventHandler(async event => {
  requirePerm(event, 'orders.view')
  const sql = useDb()
  const [week, top] = await Promise.all([
    sql<{ day: string; total: number; count: number }[]>`
      SELECT to_char(d, 'YYYY-MM-DD') AS day, coalesce(sum(o.total), 0)::bigint AS total, count(o.id)::int AS count
      FROM generate_series((now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date - 6, (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date, '1 day') d
      LEFT JOIN orders o ON (o.created_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date = d AND o.status <> 'cancel'
      GROUP BY d ORDER BY d`,
    sql<{ code: string; name: string; slug: string; image: string | null; qty: number; total: number }[]>`
      SELECT i.code, i.name, p.slug, p.images->>0 AS image, sum(i.qty)::int AS qty, sum(i.qty * i.price)::bigint AS total
      FROM order_items i JOIN orders o ON o.id = i.order_id JOIN products p ON p.id = i.product_id
      WHERE o.status <> 'cancel' AND o.created_at > now() - interval '30 days'
      GROUP BY i.code, i.name, p.slug, p.images->>0 ORDER BY total DESC LIMIT 8`,
  ])
  return { week, top }
})
