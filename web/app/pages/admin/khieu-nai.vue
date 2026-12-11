<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })

type Status = 'new' | 'acked' | 'resolved'
interface Complaint {
  id: string; createdAt: string; orderId: string | null; type: string; name: string; phone: string; content: string
  status: Status; staffNote: string | null; handledAt: string | null; handlerName: string | null
  ackBy: string; negotiateBy: string; ackLate: boolean; negotiateLate: boolean
}

const STATUS: Record<Status, [cls: string, label: string]> = {
  new: ['amber', 'Mới'], acked: ['blue', 'Đã tiếp nhận'], resolved: ['green', 'Đã giải quyết'],
}
// Bước tiếp theo theo luật: tiếp nhận (Đ31) rồi thương lượng, giải quyết (Đ57).
const NEXT: Record<Status, [to: Status, label: string][]> = {
  new: [['acked', 'Xác nhận đã tiếp nhận'], ['resolved', 'Đã giải quyết xong']],
  acked: [['resolved', 'Đã giải quyết xong']],
  resolved: [],
}

const route = useRoute()
const can = useCan()
const status = computed(() => (String(route.query.status) in STATUS ? String(route.query.status) : ''))
const page = computed(() => Math.max(1, Number(route.query.page) || 1))
const setQuery = (q: Record<string, string | number | undefined>) =>
  navigateTo({ query: { ...route.query, page: undefined, ...q } }, { replace: true })

const { data, refresh } = await useAsyncData('admin-complaints', () => adminFetch<{ rows: Complaint[]; total: number; pageSize: number }>('/api/admin/complaints', {
  query: { status: status.value || undefined, page: page.value },
}), { watch: [status, page] })
const pages = computed(() => Math.max(1, Math.ceil((data.value?.total ?? 0) / (data.value?.pageSize ?? 30))))

const dt = (s: string): string => new Date(s).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
const late = (c: Complaint): boolean => c.ackLate || c.negotiateLate

const cur = ref<Complaint | null>(null)
const note = ref('')
const saving = ref(false)
function open(c: Complaint): void { cur.value = c; note.value = c.staffNote ?? '' }

async function save(patch: { status?: Status; staffNote?: string }): Promise<void> {
  if (!cur.value || saving.value) return
  saving.value = true
  try {
    const r = await adminFetch<Partial<Complaint>>(`/api/admin/complaints/${cur.value.id}`, { method: 'PATCH', body: patch })
    cur.value = { ...cur.value, ...r }
    adminToast('Đã lưu')
    await Promise.all([refresh(), refreshSummary()])
  } catch (e) {
    adminToast(errMsg(e))
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <AdminTop title="Khiếu nại" />
  <main class="app-content">
    <div class="toolbar">
      <select name="status" :value="status" aria-label="Trạng thái" @change="setQuery({ status: ($event.target as HTMLSelectElement).value || undefined })">
        <option value="">Mọi trạng thái</option>
        <option v-for="([, label], s) in STATUS" :key="s" :value="s">{{ label }}</option>
      </select>
    </div>

    <div class="panel" style="padding:6px 8px">
      <div class="table-scroll"><table class="data wide">
        <thead><tr><th>Mã</th><th>Khách</th><th>Loại</th><th>Hạn tiếp nhận</th><th>Hạn thương lượng</th><th>Trạng thái</th></tr></thead>
        <tbody>
          <tr v-for="c in data?.rows" :key="c.id" class="row-link" :class="{ late: late(c) }" tabindex="0" @click="open(c)" @keydown.enter="open(c)">
            <td><b class="mono" style="white-space:nowrap">{{ c.id }}</b><span class="sub-muted">{{ dt(c.createdAt) }}</span></td>
            <td>{{ c.name }}<span class="sub-muted mono">{{ c.phone }}</span></td>
            <td>{{ c.type }}<span v-if="c.orderId" class="sub-muted mono">Đơn {{ c.orderId }}</span></td>
            <td>{{ dmy(c.ackBy) }}<span v-if="c.ackLate" class="sub-err">Quá hạn</span></td>
            <td>{{ dmy(c.negotiateBy) }}<span v-if="c.negotiateLate" class="sub-err">Quá hạn</span></td>
            <td><span class="badge" :class="STATUS[c.status][0]">{{ STATUS[c.status][1] }}</span></td>
          </tr>
          <tr v-if="data && !data.rows.length"><td colspan="6" class="empty-state">Không có khiếu nại phù hợp</td></tr>
        </tbody>
      </table></div>
    </div>
    <div v-if="pages > 1" class="row-flex" style="justify-content:center">
      <button class="btn btn-outline btn-sm" :disabled="page <= 1" @click="setQuery({ page: page - 1 })"><i class="ti ti-chevron-left" /> Trước</button>
      <span class="muted">Trang {{ page }} / {{ pages }}</span>
      <button class="btn btn-outline btn-sm" :disabled="page >= pages" @click="setQuery({ page: page + 1 })">Sau <i class="ti ti-chevron-right" /></button>
    </div>
    <div class="box-note">Luật Bảo vệ quyền lợi người tiêu dùng 2023: xác nhận đã tiếp nhận trong <b>03 ngày làm việc</b> (Điều 31), tổ chức thương lượng trong <b>07 ngày làm việc</b> (Điều 57) kể từ khi nhận khiếu nại.</div>

    <AdminModal v-if="cur" :title="`Khiếu nại ${cur.id}`" wide @close="cur = null">
      <div class="kv">
        <b>Gửi lúc</b><span>{{ dt(cur.createdAt) }}</span>
        <b>Khách</b><span>{{ cur.name }} · <a class="mono link" :href="`tel:${cur.phone}`"><i class="ti ti-phone" /> {{ cur.phone }}</a></span>
        <b>Loại</b><span>{{ cur.type }}</span>
        <template v-if="cur.orderId"><b>Đơn hàng</b><span><NuxtLink class="mono link" :to="`/admin/don-hang/${cur.orderId}`">{{ cur.orderId }}</NuxtLink></span></template>
        <b>Nội dung</b><span class="pre">{{ cur.content }}</span>
        <b>Tiếp nhận trước</b><span>{{ dmy(cur.ackBy) }} <span v-if="cur.ackLate" class="badge red">Quá hạn</span></span>
        <b>Thương lượng trước</b><span>{{ dmy(cur.negotiateBy) }} <span v-if="cur.negotiateLate" class="badge red">Quá hạn</span></span>
        <b>Trạng thái</b><span><span class="badge" :class="STATUS[cur.status][0]">{{ STATUS[cur.status][1] }}</span></span>
        <b>Người xử lý</b><span>{{ cur.handlerName ? `${cur.handlerName} · ${dt(cur.handledAt!)}` : 'Chưa có' }}</span>
      </div>
      <template v-if="can('complaints.write')">
        <hr class="divider">
        <div v-if="NEXT[cur.status].length" class="row-flex">
          <button v-for="[to, label] in NEXT[cur.status]" :key="to" class="btn btn-sm btn-outline" :disabled="saving" @click="save({ status: to })">{{ label }}</button>
        </div>
        <div class="field" style="margin:14px 0 0">
          <label for="kn-note">Ghi chú xử lý</label>
          <textarea id="kn-note" v-model="note" rows="3" maxlength="3000" placeholder="Đã gọi khách, hẹn kỹ thuật…" />
        </div>
        <div class="actions"><button class="btn btn-primary" :disabled="saving || note.trim() === (cur.staffNote ?? '')" @click="save({ staffNote: note })">Lưu ghi chú</button></div>
      </template>
      <p v-else-if="cur.staffNote" class="pre" style="margin-top:12px"><b>Ghi chú:</b> {{ cur.staffNote }}</p>
    </AdminModal>
  </main>
</template>

<style scoped>
tr.late td{background:var(--danger-bg)}
tr.late:hover td{background:color-mix(in srgb,var(--danger) 14%,var(--surface))}
.pre{white-space:pre-wrap;overflow-wrap:anywhere}
.link{text-decoration:underline}
.kv{grid-template-columns:140px 1fr}
</style>
