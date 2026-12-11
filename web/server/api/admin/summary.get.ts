// Số việc chờ xử lý: badge ở menu và ô số ở Tổng quan.
export default defineEventHandler(async () => {
  const sql = useDb()
  const [[o], [i], [l], [c]] = await Promise.all([
    sql<AdminSummary['orders'][]>`SELECT
        count(*) FILTER (WHERE status = 'new')::int AS new,
        count(*) FILTER (WHERE status = 'bank-wait')::int AS bank_wait,
        count(*) FILTER (WHERE status IN ('confirmed', 'paid'))::int AS to_ship,
        count(*) FILTER (WHERE (created_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date = (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date AND status <> 'cancel')::int AS today,
        coalesce(sum(total) FILTER (WHERE (created_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date = (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date AND status <> 'cancel'), 0)::bigint AS today_total
      FROM orders`,
    sql<AdminSummary['installs'][]>`SELECT
        count(*) FILTER (WHERE install->>'status' = 'Chờ xếp lịch')::int AS pending,
        count(*) FILTER (WHERE (install->>'date')::date BETWEEN (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date AND (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date + 7
          AND install->>'status' NOT IN ('Đã huỷ', 'Đã lắp'))::int AS next7
      FROM orders WHERE install IS NOT NULL AND status <> 'cancel'`,
    sql<AdminSummary['leads'][]>`SELECT
        count(*) FILTER (WHERE kind = 'quote')::int AS quote,
        count(*) FILTER (WHERE kind = 'callback')::int AS callback,
        count(*) FILTER (WHERE kind = 'register')::int AS register
      FROM leads WHERE status = 'new'`,
    sql<AdminSummary['complaints'][]>`SELECT
        count(*) FILTER (WHERE status <> 'resolved')::int AS open,
        count(*) FILTER (WHERE (status = 'new' AND ack_by < CURRENT_DATE) OR (status <> 'resolved' AND negotiate_by < CURRENT_DATE))::int AS overdue
      FROM complaints`,
  ])
  return { orders: o!, installs: i!, leads: l!, complaints: c! } satisfies AdminSummary
})
