<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
const summary = useAdminSummary()
const can = useCan()
const { data } = await useAsyncData('admin-dashboard', () =>
  can('orders.view') ? adminFetch<{ week: { day: string; total: number; count: number }[]; top: { code: string; name: string; slug: string; image: string | null; qty: number; total: number }[] }>('/api/admin/dashboard') : Promise.resolve(null))

const todo = computed(() => {
  const s = summary.value
  if (!s) return []
  return ([
    ['amber', s.orders.new, 'đơn mới chờ gọi xác nhận', '/admin/don-hang?status=new'],
    ['blue', s.orders.bankWait, 'đơn chờ khách chuyển khoản', '/admin/don-hang?status=bank-wait'],
    ['blue', s.orders.toShip, 'đơn đã xác nhận, chờ giao', '/admin/don-hang?status=confirmed'],
    ['amber', s.installs.pending, 'lịch lắp đặt chờ xếp thợ', '/admin/lich-lap?status=pending'],
    ['amber', s.leads.quote, 'yêu cầu báo giá mới', '/admin/yeu-cau?kind=quote'],
    ['amber', s.leads.callback, 'khách nhờ gọi lại', '/admin/yeu-cau?kind=callback'],
    ['blue', s.leads.register, 'đăng ký thợ / đại lý chờ duyệt', '/admin/yeu-cau?kind=register'],
    ['red', s.complaints.overdue, 'khiếu nại quá hạn luật định', '/admin/khieu-nai'],
  ] as const).filter(t => t[1] > 0)
})
const maxDay = computed(() => Math.max(1, ...(data.value?.week ?? []).map(d => d.total)))
const shortMoney = (n: number): string => n >= 1e6 ? `${(n / 1e6).toLocaleString('vi-VN', { maximumFractionDigits: 1 })} tr` : n.toLocaleString('vi-VN')
const weekday = (d: string): string => ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][new Date(d + 'T00:00:00').getDay()]!
</script>

<template>
  <AdminTop title="Tổng quan">
    <a class="btn btn-outline btn-sm" href="/" target="_blank" rel="noopener"><i class="ti ti-external-link" /> Xem website</a>
  </AdminTop>
  <main class="app-content">
    <div v-if="summary" class="stat-grid">
      <NuxtLink class="stat-card" to="/admin/don-hang"><div class="label">Đơn hôm nay</div><div class="value">{{ summary.orders.today }}</div><div class="kpi-trend">{{ money(summary.orders.todayTotal) }}</div></NuxtLink>
      <NuxtLink class="stat-card" to="/admin/don-hang?status=new"><div class="label">Chờ xác nhận</div><div class="value">{{ summary.orders.new }}</div><div class="kpi-trend">Gọi khách trong giờ làm việc</div></NuxtLink>
      <NuxtLink class="stat-card" to="/admin/lich-lap"><div class="label">Lắp đặt 7 ngày tới</div><div class="value">{{ summary.installs.next7 }}</div><div class="kpi-trend">{{ summary.installs.pending }} lịch chờ xếp thợ</div></NuxtLink>
      <NuxtLink class="stat-card" :class="{ bad: summary.complaints.overdue }" to="/admin/khieu-nai"><div class="label">Khiếu nại đang mở</div><div class="value">{{ summary.complaints.open }}</div><div class="kpi-trend">{{ summary.complaints.overdue ? `${summary.complaints.overdue} quá hạn luật định` : 'Không có hồ sơ quá hạn' }}</div></NuxtLink>
    </div>

    <div class="grid-2">
      <div class="panel">
        <h2><span><i class="ti ti-alert-triangle" /> Việc cần làm ngay</span></h2>
        <ul v-if="todo.length" class="todo">
          <li v-for="[cls, n, label, to] in todo" :key="to"><NuxtLink :to="to"><span class="badge cnt" :class="cls">{{ n }}</span>{{ label }}<i class="ti ti-chevron-right go" /></NuxtLink></li>
        </ul>
        <p v-else class="empty-state">Không còn việc chờ. 👍</p>
      </div>
      <div v-if="data" class="panel">
        <h2><span><i class="ti ti-chart-bar" /> Doanh số 7 ngày</span><span class="muted" style="font-size:12px;font-weight:500">Theo đơn đặt, trừ đơn huỷ</span></h2>
        <div class="cols">
          <div v-for="(d, i) in data.week" :key="d.day" class="c" :class="{ today: i === data.week.length - 1 }" :title="`${d.count} đơn · ${money(d.total)}`">
            <span>{{ d.total ? shortMoney(d.total) : '' }}</span>
            <i :style="{ height: `${Math.max(2, (d.total / maxDay) * 120)}px` }" />
            <span>{{ weekday(d.day) }}</span>
          </div>
        </div>
      </div>
    </div>

    <div v-if="data" class="panel" style="padding:14px 8px">
      <h2 style="padding:0 12px"><span><i class="ti ti-trophy" /> Mã bán chạy · 30 ngày</span></h2>
      <div class="table-scroll"><table class="data">
        <thead><tr><th>Sản phẩm</th><th class="right">SL</th><th class="right">Doanh số</th></tr></thead>
        <tbody>
          <tr v-for="p in data.top" :key="p.code">
            <td><div class="row-flex" style="flex-wrap:nowrap"><img v-if="p.image" class="th-img" :src="p.image" alt=""><span>{{ p.name }}<span class="sub-muted mono">{{ p.code }}</span></span></div></td>
            <td class="right">{{ p.qty }}</td><td class="right"><b>{{ money(p.total) }}</b></td>
          </tr>
          <tr v-if="!data.top.length"><td colspan="3" class="empty-state">Chưa có đơn trong 30 ngày</td></tr>
        </tbody>
      </table></div>
    </div>
  </main>
</template>

<style scoped>
.cols{display:flex;align-items:flex-end;gap:10px;height:170px;padding-top:10px}
.cols .c{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;gap:4px;font-size:11.5px;color:var(--muted)}
.cols .c i{display:block;width:100%;max-width:46px;background:var(--brand-tint);border:1px solid var(--brand);border-radius:var(--radius-sm) var(--radius-sm) 0 0}
.cols .c.today i{background:var(--brand)}
.todo{list-style:none;margin:0;padding:0}
.todo li a{display:flex;align-items:center;gap:10px;padding:10px 4px;border-bottom:1px solid var(--border);font-size:13.4px}
.todo li:last-child a{border-bottom:none}
.todo li a:hover{background:var(--bg)}
.todo .cnt{min-width:30px;justify-content:center}
.todo .go{margin-left:auto;color:var(--muted)}
.stat-card{display:block;color:inherit}
</style>
