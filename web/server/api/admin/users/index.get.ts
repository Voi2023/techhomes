// Danh sách tài khoản quản trị (chỉ chủ).
export default defineEventHandler(async event => {
  requirePerm(event, 'users.manage')
  return useDb()<AdminUserRow[]>`
    SELECT id, email, name, role, stores, totp_secret IS NOT NULL AS has2fa, last_login_at, disabled_at, disabled_note,
      coalesce(locked_until > now(), false) AS locked, created_at
    FROM admin_users ORDER BY disabled_at IS NOT NULL, role = 'owner' DESC, name`
})
