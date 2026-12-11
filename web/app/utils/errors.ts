/** Lấy câu báo lỗi tiếng Việt từ lỗi $fetch (server trả statusMessage). */
export function errMsg(e: unknown): string {
  if (typeof e === 'object' && e !== null) {
    const d = (e as { data?: { statusMessage?: string; message?: string } }).data
    if (d?.statusMessage) return d.statusMessage
  }
  return `Chưa gửi được, thử lại hoặc gọi ${COMPANY.phone}.`
}
