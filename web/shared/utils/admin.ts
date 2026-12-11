// Vai trò và quyền quản trị GĐ1. Theo bảng "Ai làm được gì" (docs/tai-lieu, đề xuất chờ Techhomes xác nhận).
export const ROLES = {
  owner: 'Chủ',
  manager: 'Quản lý showroom',
  sales: 'Bán hàng',
  coordinator: 'Điều phối lắp đặt',
  accountant: 'Kế toán',
} as const
export type Role = keyof typeof ROLES

export const PERMS = {
  'orders.view': ['owner', 'manager', 'sales', 'coordinator', 'accountant'],
  'orders.write': ['owner', 'manager', 'sales'],
  'install.write': ['owner', 'manager', 'coordinator'],
  'leads.write': ['owner', 'manager', 'sales'],
  'complaints.write': ['owner', 'manager', 'sales', 'coordinator'],
  'products.write': ['owner', 'manager'],
  'content.write': ['owner', 'manager'],
  'users.manage': ['owner'],
  'audit.view': ['owner', 'manager', 'accountant'],
} as const satisfies Record<string, readonly Role[]>
export type Perm = keyof typeof PERMS

export const can = (role: string | undefined, perm: Perm): boolean => (PERMS[perm] as readonly string[]).includes(role ?? '')

export interface AdminMe { id: number; email: string; name: string; role: Role; stores: number[] }

/** Số việc chờ xử lý, hiện ở menu và Tổng quan. */
export interface AdminSummary {
  orders: { new: number; bankWait: number; toShip: number; today: number; todayTotal: number }
  installs: { pending: number; next7: number }
  leads: { quote: number; callback: number; register: number }
  complaints: { open: number; overdue: number }
}
