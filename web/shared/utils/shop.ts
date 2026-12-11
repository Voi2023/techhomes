/* Luật dùng chung cho trình duyệt và server (Nuxt tự import từ shared/utils).
   Số tiền là đồng, đã gồm VAT. Biểu phí là số minh hoạ — chờ Techhomes xác nhận. */

export interface Product {
  id: number
  slug: string
  code: string
  name: string
  brand: string
  category: string
  type: string
  model: string
  price: number
  oldPrice: number | null
  isNew: boolean
  images: string[]
  specs: [string, string][]
}

export interface Category {
  slug: string
  name: string
  note: string
  image: string
  imageFit: boolean
}

export const COMPANY = {
  name: 'Techhomes',
  legal: 'Công ty TNHH Techhomes Việt Nam',
  taxCode: '0315289804',
  phone: '0988 128 302',
  tel: '0988128302',
  phone2: '0908 523 234',
  email: 'thamnguyen@techhomes.vn',
} as const

export const SHOWROOMS = [
  { name: 'Showroom Phú Nhuận', addr: '132 Nguyễn Trọng Tuyển, phường Phú Nhuận, TP.HCM', open: 'Thứ 2 – Thứ 7 · 08:30 – 17:30' },
  { name: 'Showroom Hòa Hưng', addr: '283/57 Cách Mạng Tháng Tám, phường Hòa Hưng, TP.HCM', open: 'Thứ 2 – Thứ 7 · 08:30 – 17:30' },
  { name: 'Kho Quận 9', addr: 'Số 17 Đường B3, KĐT Đông Tăng Long, phường Long Phước, TP.HCM', open: 'Kho giao nhận · gọi trước khi ghé' },
] as const

export const AREAS = [
  { k: 'hcm1', l: 'TP.HCM · khu vực 1', days: '1 ngày', hcm: true },
  { k: 'hcm2', l: 'TP.HCM · khu vực 2', days: '1–2 ngày', hcm: true },
  { k: 'tinh', l: 'Tỉnh, thành khác', days: '2–3 ngày', hcm: false },
] as const
export type AreaKey = (typeof AREAS)[number]['k']

/** Đơn từ mức này được trả góp 0% (cổng Payoo là tuỳ chọn thêm, chưa bật). */
export const INS_MIN = 3_000_000

export const money = (n: number): string => n.toLocaleString('vi-VN') + ' ₫'
export const minMonthly = (price: number): number => Math.ceil(price / 12 / 1000) * 1000
export const discountPct = (p: Pick<Product, 'price' | 'oldPrice'>): number =>
  p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0

/** Bỏ dấu, chữ thường, bỏ dấu chấm/gạch/khoảng trắng: "538.01.111" → "53801111", "Bếp từ" → "beptu". */
export const norm = (s: string): string =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/[.\-\s/]/g, '')

const FEE_INS: [RegExp, number][] = [[/Bếp/, 300_000], [/hút mùi/i, 400_000], [/rửa chén|Lò/, 350_000], [/^Khóa/, 300_000]]
/** Phí lắp đặt 1 chiếc; 0 = không nhận lắp qua web. */
export const installFee = (p: Pick<Product, 'type' | 'category'>): number =>
  FEE_INS.find(([r]) => r.test(p.type))?.[1] ?? (p.category === 'phu-kien-tu-bep' ? 150_000 : 0)

export const PHONE_RE = /^0\d{9}$/
export const TAX_RE = /^(\d{10}|\d{13})$/
export const cleanPhone = (s: string): string => s.replace(/[\s.]/g, '')

export const ORDER_STATUS: Record<string, [cls: string, label: string]> = {
  new: ['new', 'Chờ gọi xác nhận'],
  'bank-wait': ['wait', 'Chờ chuyển khoản QR'],
  paid: ['paid', 'Đã thanh toán · chờ giao'],
  confirmed: ['paid', 'Đã xác nhận · chờ giao'],
  shipping: ['paid', 'Đang giao'],
  done: ['paid', 'Đã nhận hàng'],
  cancel: ['fail', 'Đã huỷ'],
}
/** Màu badge quản trị theo trạng thái đơn. */
export const ORDER_BADGE: Record<string, string> = { new: 'amber', 'bank-wait': 'amber', paid: 'blue', confirmed: 'blue', shipping: 'blue', done: 'green', cancel: 'gray' }
/** Luồng trạng thái đơn ở quản trị: từ → được chuyển sang. Server kiểm theo bảng này. */
export const ORDER_NEXT: Record<string, string[]> = {
  new: ['confirmed', 'cancel'],
  'bank-wait': ['paid', 'cancel'],
  paid: ['shipping', 'cancel'],
  confirmed: ['shipping', 'cancel'],
  shipping: ['done'],
}
/** Buổi lắp đặt. */
export const SLOTS = ['Sáng 8:00 – 12:00', 'Chiều 13:00 – 17:00'] as const
export const INSTALL_BADGE: Record<string, string> = { 'Chờ xếp lịch': 'amber', 'Đã xếp lịch': 'blue', 'Đã lắp': 'green', 'Đã huỷ': 'gray' }
export const PAY_NAME = { cod: 'Tiền mặt khi nhận', bank: 'Chuyển khoản QR' } as const
export type PayKey = keyof typeof PAY_NAME

/** Ngày thứ n (chỉ tính Thứ 2 – Thứ 6) sau `from`. */
export function addWorkdays(from: Date, n: number): Date {
  const d = new Date(from)
  let k = 0
  while (k < n) {
    d.setDate(d.getDate() + 1)
    if (d.getDay() % 6) k++
  }
  return d
}

export const dmy = (d: string | number | Date): string =>
  new Date(d).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Asia/Ho_Chi_Minh' })

/** Link cũ có dấu chấm chỉ chuyển hướng khi là đuôi trang (.html, .php…); còn lại là file tĩnh, bỏ qua. */
export const isRedirectablePath = (path: string): boolean => !path.includes('.') || /\.(html?|php|aspx?)$/i.test(path)
