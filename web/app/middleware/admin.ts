// Trang /admin/* (trừ đăng nhập) cần đã qua 2FA. Trang có meta.perm thì kiểm thêm quyền.
export default defineNuxtRouteMiddleware(async to => {
  const me = useAdminMe()
  if (!me.value) me.value = await $fetch<AdminMe>('/api/admin/auth/me').catch(() => null)
  if (!me.value) return navigateTo({ path: '/admin/dang-nhap', query: to.fullPath === '/admin' ? {} : { next: to.fullPath } })
  const perm = to.meta.perm as Perm | undefined
  if (perm && !can(me.value.role, perm)) return abortNavigation(createError({ statusCode: 403, statusMessage: 'Tài khoản của bạn không có quyền vào mục này.' }))
})
