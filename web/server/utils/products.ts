import type postgres from 'postgres'

export const PRODUCT_COLS = ['id', 'slug', 'code', 'name', 'brand', 'category', 'type', 'model', 'price', 'old_price', 'is_new', 'images', 'specs'] as const

/** Điều kiện tìm: mỗi từ phải khớp tên/thương hiệu (không dấu) hoặc mã hàng (bỏ dấu chấm). */
export function searchWhere(sql: postgres.Sql, q: string): postgres.PendingQuery<postgres.Row[]> {
  const words = q.trim().split(/\s+/).filter(Boolean).slice(0, 6)
  if (!words.length) return sql`TRUE`
  return words.reduce((acc, w) => {
    const plain = likeEscape(w.toLowerCase().replace(/[^0-9a-z]/g, ''))
    const text = likeEscape(w.toLowerCase())
    const one = sql`(unaccent_immutable(lower(name || ' ' || brand)) LIKE '%' || unaccent_immutable(${text}) || '%'
      ${plain.length >= 3 ? sql`OR sku_plain LIKE ${'%' + plain + '%'}` : sql``})`
    return sql`${acc} AND ${one}`
  }, sql`TRUE`)
}
