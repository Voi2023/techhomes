// File Excel sản phẩm: cột của file mẫu (cũng là cột khi xuất), nhận tiêu đề cột, đọc từng ô.
// Dùng chung: trình duyệt nhận cột, server đọc lại từng ô và kiểm tra với dữ liệu thật.
// Quy ước ô: để trống = giữ nguyên giá trị đang có; "-" = xoá (chỉ cột không bắt buộc).

export const SHEET_COLS = [
  { key: 'code', label: 'Mã hàng', alias: ['ma', 'sku', 'ma san pham'] },
  { key: 'name', label: 'Tên sản phẩm', alias: ['ten', 'ten hang'] },
  { key: 'brand', label: 'Thương hiệu', alias: ['brand'] },
  { key: 'category', label: 'Danh mục', alias: [] },
  { key: 'type', label: 'Loại hàng', alias: ['loai'] },
  { key: 'model', label: 'Model', alias: [] },
  { key: 'price', label: 'Giá bán', alias: ['gia'] },
  { key: 'oldPrice', label: 'Giá cũ', alias: ['gia niem yet', 'gia niem yet co vat', 'gia gach'] },
  { key: 'slug', label: 'Đường dẫn', alias: ['slug'] },
  { key: 'visible', label: 'Hiện trên web', alias: ['hien'] },
  { key: 'isNew', label: 'Hàng mới', alias: ['moi'] },
  { key: 'images', label: 'Ảnh', alias: ['hinh', 'hinh anh'] },
  { key: 'specs', label: 'Thông số', alias: ['thong so ky thuat'] },
] as const

export type SheetKey = (typeof SHEET_COLS)[number]['key']
export type SheetCell = string | number | boolean
export const SHEET_KEYS = SHEET_COLS.map(c => c.key) as [SheetKey, ...SheetKey[]]
export const SHEET_LABEL = Object.fromEntries(SHEET_COLS.map(c => [c.key, c.label])) as Record<SheetKey, string>
/** Mỗi lần nhập tối đa; ~10.000 mã GĐ1. */
export const SHEET_MAX_ROWS = 20_000

export interface SheetRow {
  code: string; name: string; brand: string; category: string; type: string; model: string
  price: number; oldPrice: number | null; slug: string; visible: boolean; isNew: boolean
  images: string[]; specs: [string, string][]
}
export interface SheetError { col: SheetKey | null; msg: string }

const plain = (s: string): string =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/\s+/g, ' ').trim()

/** "Bếp từ Häfele HC-I773D" → "bep-tu-hafele-hc-i773d" */
export const slugify = (s: string): string => plain(s).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 120)

/** Mã so trùng giống cột sku_plain trong DB: "538.01.111" = "53801111". */
export const skuPlain = (code: string): string => code.replace(/[^0-9A-Za-z]/g, '').toLowerCase()

/** Hàng tiêu đề → { chỉ số cột: khoá }. Cột lạ bỏ qua; cột trùng lấy cột đầu tiên. */
export function mapHeaders(header: unknown[]): Map<number, SheetKey> {
  const out = new Map<number, SheetKey>()
  const used = new Set<SheetKey>()
  header.forEach((h, i) => {
    const t = plain(String(h ?? ''))
    const col = SHEET_COLS.find(c => plain(c.label) === t || (c.alias as readonly string[]).includes(t))
    if (col && !used.has(col.key)) { out.set(i, col.key); used.add(col.key) }
  })
  return out
}

const CLEAR = '-'
const YES = ['co', 'x', '1', 'yes', 'true', 'hien']
const NO = ['khong', '0', 'no', 'false', 'an']
const MAX_PRICE = 10_000_000_000
const IMG_RE = /^(https?:\/\/[^\s]+|\/(?!\/)[^\s]*)$/i

/** 26390000 · "26.390.000" · "26,390,000 ₫" → 26390000; sai → null. */
function money(v: SheetCell): number | null {
  if (typeof v === 'number') return Number.isFinite(v) ? Math.round(v) : null
  const s = String(v).replace(/[\s.,₫đ]|vnd/gi, '')
  return /^\d{1,11}$/.test(s) ? Number(s) : null
}

/** Đọc các ô có giá trị của một dòng. Chỉ kiểm tra từng ô; đủ cột hay chưa thì server xét. */
export function parseSheetRow(cells: Partial<Record<SheetKey, SheetCell>>): { data: Partial<SheetRow>; errors: SheetError[] } {
  const data: Partial<SheetRow> = {}
  const errors: SheetError[] = []
  const bad = (col: SheetKey, msg: string): void => { errors.push({ col, msg }) }
  const str = (k: SheetKey, min: number, max: number): string | undefined => {
    const s = String(cells[k]).trim()
    if (s.length < min) bad(k, `${SHEET_LABEL[k]} cần ít nhất ${min} ký tự`)
    else if (s.length > max) bad(k, `${SHEET_LABEL[k]} tối đa ${max} ký tự`)
    else return s
  }

  for (const k of SHEET_KEYS) {
    const v = cells[k]
    if (v === undefined || v === null || String(v).trim() === '') continue
    const s = String(v).trim()
    const clear = s === CLEAR
    switch (k) {
      case 'code': data.code = str(k, 2, 40); break
      case 'name': data.name = str(k, 3, 200); break
      case 'brand': data.brand = str(k, 1, 60); break
      case 'category': data.category = s; break
      case 'type': data.type = str(k, 1, 100); break
      case 'model': data.model = clear ? '' : str(k, 0, 100); break
      case 'slug':
        if (/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s) && s.length <= 120) data.slug = s
        else bad(k, 'Đường dẫn chỉ gồm chữ thường không dấu, số, dấu gạch ngang (tối đa 120 ký tự)')
        break
      case 'price': case 'oldPrice': {
        if (k === 'oldPrice' && (clear || s === '0')) { data.oldPrice = null; break }
        const n = money(v)
        if (n === null || n <= 0 || n > MAX_PRICE) bad(k, `${SHEET_LABEL[k]} "${s}" không phải số tiền hợp lệ`)
        else data[k] = n
        break
      }
      case 'visible': case 'isNew': {
        const t = typeof v === 'boolean' ? (v ? 'yes' : 'no') : plain(s)
        if (YES.includes(t)) data[k] = true
        else if (NO.includes(t)) data[k] = false
        else bad(k, `${SHEET_LABEL[k]} ghi "Có" hoặc "Không"`)
        break
      }
      case 'images': {
        const list = clear ? [] : s.split(/[\s,;]+/).filter(Boolean)
        const wrong = list.find(u => !IMG_RE.test(u) || u.length > 500)
        if (wrong) bad(k, `Ảnh "${wrong.slice(0, 60)}" phải là link http(s):// hoặc bắt đầu bằng /`)
        else if (list.length > 20) bad(k, 'Tối đa 20 ảnh')
        else data.images = list
        break
      }
      case 'specs': {
        const lines = clear ? [] : s.split(/\r?\n/).map(l => l.trim()).filter(Boolean)
        const specs: [string, string][] = []
        for (const l of lines) {
          const i = l.indexOf(':')
          const label = l.slice(0, i).trim(), value = l.slice(i + 1).trim()
          if (i < 1 || !label || !value) { bad(k, `Thông số "${l.slice(0, 60)}" ghi dạng "Tên: giá trị", mỗi dòng một thông số`); break }
          if (label.length > 80 || value.length > 300) { bad(k, 'Tên thông số tối đa 80, giá trị tối đa 300 ký tự'); break }
          specs.push([label, value])
        }
        if (specs.length > 40) bad(k, 'Tối đa 40 dòng thông số')
        else if (specs.length === lines.length) data.specs = specs
        break
      }
    }
  }
  return { data, errors }
}

/** Một sản phẩm → các ô theo file mẫu (để xuất Excel). */
export function toSheetCells(p: SheetRow, categoryName: string): Record<string, string | number> {
  const v: Record<SheetKey, string | number> = {
    code: p.code, name: p.name, brand: p.brand, category: categoryName, type: p.type, model: p.model,
    price: p.price, oldPrice: p.oldPrice ?? '', slug: p.slug, visible: p.visible ? 'Có' : 'Không', isNew: p.isNew ? 'Có' : 'Không',
    images: p.images.join('\n'), specs: p.specs.map(([a, b]) => `${a}: ${b}`).join('\n'),
  }
  return Object.fromEntries(SHEET_COLS.map(c => [c.label, v[c.key]]))
}

export interface ImportLine { line: number; cells: Partial<Record<SheetKey, SheetCell>> }
export interface ImportError { line: number; col: string; msg: string }
export interface ImportUpdate { id: number; line: number; code: string; name: string; set: Partial<SheetRow>; before: Partial<SheetRow> }
export interface ImportPlan {
  creates: (SheetRow & { line: number })[]
  updates: ImportUpdate[]
  same: number
  errors: ImportError[]
  fields: Partial<Record<SheetKey, number>>
}

const NEW_REQUIRED = ['name', 'brand', 'category', 'type', 'price'] as const
/** Mã là khoá để khớp nên không đổi qua file (khác dấu chấm vẫn là một mã). */
const UPDATABLE = SHEET_KEYS.filter(k => k !== 'code')

/** Đối chiếu các dòng của file với sản phẩm đang có: mã mới → thêm, mã có rồi → sửa các ô khác giá trị hiện tại.
 *  Dòng có lỗi bị bỏ qua cả dòng, không chặn các dòng đúng. */
export function planImport(rows: ImportLine[], categories: { slug: string; name: string }[], existing: (SheetRow & { id: number })[]): ImportPlan {
  const catOf = new Map(categories.flatMap(c => [[slugify(c.slug), c.slug], [slugify(c.name), c.slug]]))
  const bySku = new Map(existing.map(p => [skuPlain(p.code), p]))
  const slugOwner = new Map(existing.map(p => [p.slug, p.id]))   // id 0 = dòng mới trong file
  const seen = new Map<string, number>()
  const plan: ImportPlan = { creates: [], updates: [], same: 0, errors: [], fields: {} }

  for (const r of rows) {
    const fail = (col: SheetKey | null, msg: string): void => { plan.errors.push({ line: r.line, col: col ? SHEET_LABEL[col] : '', msg }) }
    const { data: d, errors } = parseSheetRow(r.cells)
    if (errors.length) { errors.forEach(e => fail(e.col, e.msg)); continue }
    if (!d.code) { fail('code', 'Thiếu mã hàng'); continue }
    const sku = skuPlain(d.code)
    if (sku.length < 2) { fail('code', 'Mã hàng cần có chữ hoặc số'); continue }
    const dup = seen.get(sku)
    if (dup) { fail('code', `Trùng mã với dòng ${dup}`); continue }
    seen.set(sku, r.line)
    if (d.category !== undefined) {
      const slug = catOf.get(slugify(d.category))
      if (!slug) { fail('category', `Danh mục "${d.category}" không có trên website`); continue }
      d.category = slug
    }
    const cur = bySku.get(sku)
    const msg = cur ? planUpdate(plan, r.line, d, cur, slugOwner) : planCreate(plan, r.line, d, sku, slugOwner)
    if (msg) fail(...msg)
  }
  return plan
}

type Fail = [SheetKey | null, string] | null

function planUpdate(plan: ImportPlan, line: number, d: Partial<SheetRow>, cur: SheetRow & { id: number }, slugOwner: Map<string, number>): Fail {
  const keys = UPDATABLE.filter(k => d[k] !== undefined && JSON.stringify(d[k]) !== JSON.stringify(cur[k]))
  if (!keys.length) { plan.same++; return null }
  const next = { ...cur, ...d }
  if (next.oldPrice !== null && next.oldPrice <= next.price) return ['oldPrice', 'Giá cũ phải lớn hơn giá bán (hoặc ghi "-" để xoá)']
  if (keys.includes('slug')) {
    const owner = slugOwner.get(next.slug)
    if (owner !== undefined && owner !== cur.id) return ['slug', `Đường dẫn ${next.slug} đã có sản phẩm khác dùng`]
    slugOwner.set(next.slug, cur.id)
  }
  plan.updates.push({ id: cur.id, line, code: cur.code, name: next.name,
    set: Object.fromEntries(keys.map(k => [k, d[k]])), before: Object.fromEntries(keys.map(k => [k, cur[k]])) })
  for (const k of keys) plan.fields[k] = (plan.fields[k] ?? 0) + 1
  return null
}

function planCreate(plan: ImportPlan, line: number, d: Partial<SheetRow>, sku: string, slugOwner: Map<string, number>): Fail {
  const miss = NEW_REQUIRED.filter(k => d[k] === undefined)
  if (miss.length) return [null, `Mã mới, thiếu cột: ${miss.map(k => SHEET_LABEL[k]).join(', ')}`]
  const price = d.price!, oldPrice = d.oldPrice ?? null
  if (oldPrice !== null && oldPrice <= price) return ['oldPrice', 'Giá cũ phải lớn hơn giá bán']
  let slug = d.slug ?? (slugify(d.name!) || sku)
  if (slugOwner.has(slug)) {
    if (d.slug) return ['slug', `Đường dẫn ${slug} đã có sản phẩm khác dùng`]
    slug = `${slug.slice(0, 119 - sku.length).replace(/-+$/, '')}-${sku}`
    if (slugOwner.has(slug)) return ['slug', `Đường dẫn ${slug} đã có sản phẩm khác dùng`]
  }
  slugOwner.set(slug, 0)
  plan.creates.push({
    line, code: d.code!, name: d.name!, brand: d.brand!, category: d.category!, type: d.type!, model: d.model ?? '',
    price, oldPrice, slug, visible: d.visible ?? false, isNew: d.isNew ?? false, images: d.images ?? [], specs: d.specs ?? [],
  })
  return null
}
