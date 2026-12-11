// Đọc/ghi Excel ở trình duyệt. SheetJS (~400 KB) chỉ nạp khi bấm nhập/xuất.
import type { CellObject } from 'xlsx'

/** Ghi các dòng (khoá = tiêu đề cột) ra .xlsx và tải về. */
export async function downloadSheet(rows: Record<string, unknown>[], file: string, header?: string[]): Promise<void> {
  const XLSX = await import('xlsx')
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows, { header }), 'Sheet1')
  XLSX.writeFile(wb, file)
}

export interface ParsedSheet { sheet: string; rows: ImportLine[]; cols: SheetKey[]; ignored: string[] }

/** Ô → giá trị gửi server: cột tiền lấy số gốc (tránh "26,390,000.00"), cột khác lấy chữ hiển thị (giữ số 0 đầu mã). */
function cellValue(c: CellObject | undefined, k: SheetKey): SheetCell | undefined {
  if (!c || c.v == null || c.v === '') return undefined
  if ((k === 'price' || k === 'oldPrice') && c.t === 'n') return c.v as number
  return c.w ?? String(c.v)
}

/** Sheet đầu tiên có cột "Mã hàng" trong 10 hàng đầu; số dòng trả về khớp số dòng trong Excel. */
// ponytail: đọc ngay trên luồng chính (file 10.000 dòng mất vài giây); chuyển sang Web Worker nếu bị đơ.
export async function readProductSheet(f: File): Promise<ParsedSheet> {
  const XLSX = await import('xlsx')
  const wb = XLSX.read(await f.arrayBuffer(), { dense: true })
  for (const sheet of wb.SheetNames) {
    const data = (wb.Sheets[sheet]?.['!data'] ?? []) as (CellObject | undefined)[][]
    const text = (r: number): string[] => Array.from(data[r] ?? [], c => (c?.w ?? String(c?.v ?? '')))
    const h = Array.from({ length: Math.min(10, data.length) }, (_, r) => r).find(r => [...mapHeaders(text(r)).values()].includes('code'))
    if (h === undefined) continue
    const map = mapHeaders(text(h))
    const rows: ImportLine[] = []
    for (let r = h + 1; r < data.length; r++) {
      const cells: ImportLine['cells'] = {}
      for (const [i, k] of map) { const v = cellValue(data[r]?.[i], k); if (v !== undefined) cells[k] = v }
      if (Object.keys(cells).length) rows.push({ line: r + 1, cells })
    }
    return { sheet, rows, cols: [...map.values()], ignored: text(h).filter((t, i) => t.trim() && !map.has(i)) }
  }
  throw new Error('Không thấy cột "Mã hàng" trong 10 hàng đầu của sheet nào. Dùng file mẫu (nút Xuất Excel).')
}
