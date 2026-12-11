<script setup lang="ts">
// Nhật ký thao tác: chỉ xem, không sửa được (trigger chặn ở database).
definePageMeta({ layout: 'admin', middleware: 'admin', perm: 'audit.view' })
interface Row { id: number; at: string; name: string | null; email: string | null; ip: string | null; action: string; target: string | null; detail: Record<string, unknown> | null }

const ACTIONS: Record<string, string> = {
  'login': 'Đăng nhập', 'login.2fa-enrolled': 'Đăng nhập · cài 2FA', 'login.fail': 'Đăng nhập sai', 'logout': 'Đăng xuất',
  'password.change': 'Đổi mật khẩu', 'user.create': 'Tạo tài khoản', 'user.update': 'Sửa tài khoản', 'user.reset': 'Đặt lại tài khoản (dòng lệnh)',
  'order.status': 'Đổi trạng thái đơn', 'order.note': 'Ghi chú đơn', 'install.update': 'Cập nhật lịch lắp',
  'lead.update': 'Xử lý yêu cầu', 'complaint.update': 'Xử lý khiếu nại',
  'product.create': 'Thêm sản phẩm', 'product.update': 'Sửa sản phẩm',
}
const GROUPS = [['', 'Mọi thao tác'], ['login', 'Đăng nhập'], ['user', 'Tài khoản'], ['order', 'Đơn hàng'], ['install', 'Lắp đặt'], ['lead', 'Yêu cầu'], ['complaint', 'Khiếu nại'], ['product', 'Sản phẩm'], ['redirect', 'Chuyển hướng']] as const

const route = useRoute()
const q = ref(String(route.query.q ?? ''))
const action = ref(String(route.query.action ?? ''))
const from = ref(String(route.query.from ?? ''))
const to = ref(String(route.query.to ?? ''))
const page = ref(Number(route.query.page ?? 1) || 1)
const query = computed(() => Object.fromEntries(Object.entries({ q: q.value, action: action.value, from: from.value, to: to.value, page: page.value > 1 ? page.value : '' }).filter(([, v]) => v)))
const { data } = await useAsyncData('admin-audit', () => adminFetch<{ items: Row[]; total: number; limit: number }>('/api/admin/audit', { query: query.value }), { watch: [query] })
watch(query, v => navigateTo({ query: v }, { replace: true }))
watch([q, action, from, to], () => { page.value = 1 })
const pages = computed(() => Math.max(1, Math.ceil((data.value?.total ?? 0) / (data.value?.limit ?? 50))))

const label = (a: string): string => ACTIONS[a] ?? (a.startsWith('redirect') ? 'Chuyển hướng 301' : a)
const when = (d: string): string => new Date(d).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'medium' })
const detailText = (d: Row['detail']): string => d ? Object.entries(d).map(([k, v]) => `${k}: ${Array.isArray(v) && v.length === 2 ? `${JSON.stringify(v[0])} → ${JSON.stringify(v[1])}` : JSON.stringify(v)}`).join(' · ') : ''
</script>

<template>
  <AdminTop title="Nhật ký thao tác" />
  <main class="app-content">
    <div class="toolbar">
      <input v-model.lazy="q" name="q" type="search" placeholder="Tìm người, email, mã đơn…" aria-label="Tìm trong nhật ký">
      <select v-model="action" name="action" aria-label="Loại thao tác"><option v-for="[v, t] in GROUPS" :key="v" :value="v">{{ t }}</option></select>
      <input v-model="from" name="from" type="date" aria-label="Từ ngày">
      <input v-model="to" name="to" type="date" aria-label="Đến ngày">
    </div>
    <div class="panel" style="padding:6px 8px">
      <div class="table-scroll"><table class="data wide">
        <thead><tr><th>Lúc</th><th>Người</th><th>Thao tác</th><th>Đối tượng</th><th>Chi tiết</th><th>IP</th></tr></thead>
        <tbody>
          <tr v-for="r in data?.items" :key="r.id">
            <td style="white-space:nowrap">{{ when(r.at) }}</td>
            <td>{{ r.name ?? '—' }}<span class="sub-muted">{{ r.email }}</span></td>
            <td><span class="badge" :class="r.action === 'login.fail' ? 'red' : 'gray'">{{ label(r.action) }}</span></td>
            <td class="mono">{{ r.target }}</td>
            <td style="max-width:420px;font-size:12.5px">{{ detailText(r.detail) }}</td>
            <td class="mono" style="font-size:12px">{{ r.ip }}</td>
          </tr>
          <tr v-if="!data?.items.length"><td colspan="6" class="empty-state">Không có thao tác khớp bộ lọc</td></tr>
        </tbody>
      </table></div>
    </div>
    <div v-if="pages > 1" class="row-flex" style="justify-content:center;margin-top:12px">
      <button class="btn btn-outline btn-sm" :disabled="page <= 1" @click="page--">‹ Trước</button>
      <span class="muted">Trang {{ page }} / {{ pages }}</span>
      <button class="btn btn-outline btn-sm" :disabled="page >= pages" @click="page++">Sau ›</button>
    </div>
  </main>
</template>
