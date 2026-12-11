// "Nhận báo giá" và "Gọi lại cho tôi" → bảng leads + Telegram nhóm bán hàng.
export default defineEventHandler(async event => {
  rateLimit(event, 'lead', 5)
  const l = await readValid(event, LeadInput)
  const sql = useDb()
  const { consent: _consent, ...row } = l
  await sql`INSERT INTO leads ${sql(row)}`
  await notifyTelegram(`${{ quote: '📐 Yêu cầu báo giá', callback: '📞 Gọi lại', register: '🧰 Đăng ký thợ/đại lý' }[l.kind]} · ${l.phone}${l.name ? ' · ' + l.name : ''}${l.productCode ? '\nMã ' + l.productCode : ''}${l.note ? '\n' + l.note : ''}${l.callWhen ? '\nGọi: ' + l.callWhen : ''}`)
  return { ok: true }
})
