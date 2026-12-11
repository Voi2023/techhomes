<script setup lang="ts">
// Đơn hàng: tab theo trạng thái (đồng bộ ?status=), tìm mã/tên/SĐT, 30 đơn một trang. Bấm dòng mở chi tiết.
definePageMeta({ layout: 'admin', middleware: 'admin', perm: 'orders.view' })
interface Row { id: string; createdAt: string; name: string; phone: string; total: number; pay: PayKey; status: string; installStatus: string | null; items: string | null }

const route = useRoute()
const status = ref(String(route.query.status ?? ''))
const q = ref(String(route.query.q ?? ''))
const page = ref(Number(route.query.page ?? 1) || 1)
const query = computed(() => Object.fromEntries(Object.entries({ status: status.value, q: q.value, page: page.value > 1 ? page.value : '' }).filter(([, v]) => v)))
const { data, error } = await useAsyncData('admin-orders', () =>
  adminFetch<{ rows: Row[]; total: number; pageSize: number; counts: Record<string, number> }>('/api/admin/orders', { query: query.value }), { watch: [query] })
watch(query, v => navigateTo({ query: v }, { replace: true }))
watch([status, q], () => { page.value = 1 })

const pages = computed(() => Math.max(1, Math.ceil((data.value?.total ?? 0) / (data.value?.pageSize ?? 30))))
const tabs = computed(() => {
  const c = data.value?.counts ?? {}
  const all = Object.values(c).reduce((s, n) => s + n, 0)
  return [['', 'Tất cả', all], ...Object.entries(ORDER_STATUS).map(([k, [, l]]) => [k, l, c[k] ?? 0])] as [string, string, number][]
})
const open = (id: string) => navigateTo(`/admin/don-hang/${encodeURIComponent(id)}`)
</script>

<template>
  <AdminTop title="Đơn hàng" />
  <main class="app-content">
    <div class="toolbar">
      <div class="tabs" role="tablist" aria-label="Trạng thái đơn" style="flex-wrap:wrap">
        <button v-for="[k, l, n] in tabs" :key="k" role="tab" :aria-selected="status === k" :class="{ active: status === k }" @click="status = k">{{ l }} · {{ n }}</button>
      </div>
    </div>
    <div class="toolbar">
      <input v-model.lazy.trim="q" name="q" type="search" placeholder="Tìm mã đơn, tên khách, số điện thoại…" aria-label="Tìm đơn">
    </div>
    <p v-if="error" class="box-note">{{ errMsg(error) }}</p>
    <div class="panel" style="padding:6px 8px">
      <div class="table-scroll"><table class="data wide">
        <thead><tr><th>Mã đơn</th><th>Khách</th><th>Sản phẩm</th><th class="right">Tổng tiền</th><th>Thanh toán</th><th>Trạng thái</th><th>Lắp đặt</th></tr></thead>
        <tbody>
          <tr v-for="o in data?.rows" :key="o.id" class="row-link" tabindex="0" @click="open(o.id)" @keydown.enter="open(o.id)">
            <td><b class="mono">{{ o.id }}</b><span class="sub-muted">{{ dmy(o.createdAt) }}</span></td>
            <td>{{ o.name }}<span class="sub-muted">{{ o.phone }}</span></td>
            <td style="max-width:320px">{{ o.items }}</td>
            <td class="right"><b>{{ money(o.total) }}</b></td>
            <td>{{ PAY_NAME[o.pay] }}</td>
            <td><span class="badge" :class="ORDER_BADGE[o.status]">{{ ORDER_STATUS[o.status]?.[1] ?? o.status }}</span></td>
            <td>{{ o.installStatus ? 'Có' : 'Không' }}<span v-if="o.installStatus" class="sub-muted">{{ o.installStatus }}</span></td>
          </tr>
          <tr v-if="data && !data.rows.length"><td colspan="7" class="empty-state">Không có đơn khớp bộ lọc</td></tr>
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
