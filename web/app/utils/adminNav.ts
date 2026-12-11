// Menu quản trị. Mục chưa làm (GĐ sau) hiện ổ khoá, bấm không vào.
export interface NavItem { icon: string; label: string; to?: string; perm?: Perm; badge?: (s: AdminSummary) => number; later?: string }
export const ADMIN_NAV: [group: string, items: NavItem[]][] = [
  ['Bán hàng', [
    { icon: 'ti-layout-dashboard', label: 'Tổng quan', to: '/admin' },
    { icon: 'ti-receipt', label: 'Đơn hàng', to: '/admin/don-hang', perm: 'orders.view', badge: s => s.orders.new + s.orders.bankWait },
    { icon: 'ti-file-invoice', label: 'Báo giá & gọi lại', to: '/admin/yeu-cau', badge: s => s.leads.quote + s.leads.callback + s.leads.register },
    { icon: 'ti-message-report', label: 'Khiếu nại', to: '/admin/khieu-nai', badge: s => s.complaints.open },
    { icon: 'ti-building-store', label: 'Bán tại showroom', later: 'GĐ2' },
    { icon: 'ti-arrow-back-up', label: 'Đổi trả', later: 'GĐ2' },
  ]],
  ['Sản phẩm', [
    { icon: 'ti-package', label: 'Sản phẩm', to: '/admin/san-pham' },
    { icon: 'ti-arrows-right', label: 'Chuyển hướng 301', to: '/admin/chuyen-huong' },
    { icon: 'ti-discount-2', label: 'Khuyến mãi', later: 'GĐ2' },
  ]],
  ['Lắp đặt & bảo hành', [
    { icon: 'ti-calendar-event', label: 'Lịch lắp đặt', to: '/admin/lich-lap', perm: 'orders.view', badge: s => s.installs.pending },
    { icon: 'ti-shield-check', label: 'Bảo hành', later: 'GĐ3' },
  ]],
  ['Kho · Nhân sự · Kế toán', [
    { icon: 'ti-building-warehouse', label: 'Cổng Kho', later: 'GĐ2' },
    { icon: 'ti-refresh', label: 'Đồng bộ MISA', later: 'GĐ2' },
    { icon: 'ti-users-group', label: 'Cổng Nhân sự', later: 'GĐ4' },
  ]],
  ['Hệ thống', [
    { icon: 'ti-shield-lock', label: 'Tài khoản & quyền', to: '/admin/tai-khoan', perm: 'users.manage' },
    { icon: 'ti-history', label: 'Nhật ký thao tác', to: '/admin/nhat-ky', perm: 'audit.view' },
  ]],
]
