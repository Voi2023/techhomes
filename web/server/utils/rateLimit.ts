import type { H3Event } from 'h3'

const hits = new Map<string, { n: number; reset: number }>()

/** Chặn một IP gọi quá `max` lần / phút vào cùng `key`.
 *  ponytail: đếm trong RAM của một tiến trình — đủ cho 1 VPS; chạy nhiều instance thì chuyển sang Postgres/Redis. */
export function rateLimit(event: H3Event, key: string, max: number, windowMs = 60_000): void {
  const ip = getRequestHeader(event, 'cf-connecting-ip') || getRequestIP(event, { xForwardedFor: true }) || 'unknown'
  const now = Date.now()
  if (hits.size > 10_000) for (const [k, h] of hits) if (h.reset < now) hits.delete(k)
  const k = `${key}:${ip}`
  const h = hits.get(k)
  if (!h || h.reset < now) {
    hits.set(k, { n: 1, reset: now + windowMs })
    return
  }
  h.n++
  if (h.n > max) throw createError({ statusCode: 429, statusMessage: 'Thao tác quá nhanh, vui lòng thử lại sau một phút.' })
}
