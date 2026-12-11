import type { H3Event } from 'h3'
import type { z } from 'zod'

/** Đọc body và kiểm tra theo schema; sai thì trả 400 với lỗi từng trường. */
export async function readValid<T extends z.ZodType>(event: H3Event, schema: T): Promise<z.infer<T>> {
  const r = schema.safeParse(await readBody(event))
  if (!r.success) {
    throw createError({ statusCode: 400, statusMessage: 'Dữ liệu chưa đúng', data: r.error.issues.map(i => ({ path: i.path.join('.'), message: i.message })) })
  }
  return r.data
}

/** Ngày mai theo giờ Việt Nam, dạng YYYY-MM-DD. */
export function tomorrowVN(): string {
  const d = new Date(Date.now() + 7 * 3600_000 + 24 * 3600_000)
  return d.toISOString().slice(0, 10)
}

/** Mã TH/KN + yymmdd (giờ VN) + 4 số ngẫu nhiên. */
export function docId(prefix: 'TH' | 'KN'): string {
  const d = new Date(Date.now() + 7 * 3600_000).toISOString().slice(2, 10).replace(/-/g, '')
  return `${prefix}${d}-${Math.floor(1000 + Math.random() * 9000)}`
}
