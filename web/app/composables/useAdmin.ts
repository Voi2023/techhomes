type FetchOpts = NonNullable<Parameters<typeof $fetch>[1]>

/** Tài khoản quản trị đang đăng nhập (null = chưa). */
export const useAdminMe = () => useState<AdminMe | null>('admin-me', () => null)

export const useAdminSummary = () => useState<AdminSummary | null>('admin-summary', () => null)

/** $fetch cho /api/admin: hết phiên (401) thì về trang đăng nhập. */
export function adminFetch<T>(url: string, opts: FetchOpts = {}): Promise<T> {
  return $fetch<T>(url, {
    ...opts,
    onResponseError({ response }) {
      if (response.status === 401) {
        useAdminMe().value = null
        navigateTo({ path: '/admin/dang-nhap', query: { next: useRoute().fullPath } })
      }
    },
  }) as Promise<T>
}

export async function refreshSummary(): Promise<void> {
  useAdminSummary().value = await adminFetch<AdminSummary>('/api/admin/summary').catch(() => useAdminSummary().value)
}

export const useCan = () => {
  const me = useAdminMe()
  return (perm: Perm): boolean => can(me.value?.role, perm)
}

/** Thông báo nhỏ góc màn hình, tự tắt sau 2,6 giây. */
export const useAdminToast = () => useState<string>('admin-toast', () => '')
let toastTimer: ReturnType<typeof setTimeout> | undefined
export function adminToast(msg: string): void {
  useAdminToast().value = msg
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { useAdminToast().value = '' }, 2600)
}
