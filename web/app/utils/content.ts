import CONTENT from '#shared/content.json'

/** Nội dung trang chính sách, trang thông tin, dự án (chép từ bản demo khách duyệt). Bản sau: soạn ở Quản trị · Nội dung. */
export type Block = [kind: string, value: unknown]
export interface DocPage { title: string; law?: string; body: Block[]; changed?: string[] }

export const PAGES = CONTENT.pages as unknown as Record<string, DocPage>
export const POLS = CONTENT.pols as unknown as Record<string, DocPage>
export const POL_ORDER = ['kiem-hang', 'doi-tra', 'bao-hanh', 'van-chuyen', 'thanh-toan', 'bao-mat', 'khieu-nai', 'dieu-khoan'] as const
export const PAGE_ORDER = ['gioi-thieu', 'cam-ket', 'cua-hang', 'huong-dan', 'doi-ngu', 'tuyen-dung'] as const
export const PROJECTS = [
  { slug: 'du-an-1', img: '/img/web/ringer.jpg', name: 'Nhà hàng Ringer Hut 3', sub: 'AEON Mall Tân Phú · 162,7 m² · 86 chỗ' },
  { slug: 'du-an-2', img: '/img/web/go.jpg', name: 'Bếp căn hộ Orchard Parkview', sub: 'Novaland · tông nâu, điểm đồng' },
  { slug: 'du-an-3', img: '/img/web/phongan.jpg', name: 'Bếp căn hộ Đảo Kim Cương', sub: 'Tủ mở âm tường, gỗ và kính' },
]
const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1)
export const polName = (k: string): string => cap((POLS[k]?.title ?? k).replace('Chính sách ', ''))
