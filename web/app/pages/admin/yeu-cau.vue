<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })

type Kind = 'quote' | 'callback' | 'register'
type Status = 'new' | 'contacted' | 'done' | 'dropped'
interface Lead {
  id: number; createdAt: string; kind: Kind; name: string | null; phone: string; who: string | null; note: string | null
  productCode: string | null; productSlug: string | null; productName: string | null; callWhen: string | null
  status: Status; staffNote: string | null; handledAt: string | null; handlerName: string | null
}

const KINDS: Record<Kind, string> = { quote: 'Yêu cầu báo giá', callback: 'Gọi lại', register: 'Đăng ký thợ/đại lý' }
const STATUS: Record<Status, [cls: string, label: string]> = {
  new: ['amber', 'Mới'], contacted: ['blue', 'Đã liên hệ'], done: ['green', 'Xong'], dropped: ['gray', 'Bỏ qua'],
}

const route = useRoute()
const summary = useAdminSummary()
const can = useCan()
const kind = computed<Kind>(() => (String(route.query.kind) in KINDS ? route.query.kind : 'quote') as Kind)
const status = computed(() => (String(route.query.status) in STATUS ? String(route.query.status) : ''))
const page = computed(() => Math.max(1, Number(route.query.page) || 1))
const setQuery = (q: Record<string, string | number | undefined>) =>
  navigateTo({ query: { ...route.query, page: undefined, ...q } }, { replace: true })

const { data, refresh } = await useAsyncData('admin-leads', () => adminFetch<{ rows: Lead[]; total: number; pageSize: number }>('/api/admin/leads', {
  query: { kind: kind.value, status: status.value || undefined, page: page.value },
}), { watch: [kind, status, page] })
const pages = computed(() => Math.max(1, Math.ceil((data.value?.total ?? 0) / (data.value?.pageSize ?? 30))))

const dt = (s: string): string => new Date(s).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })

const cur = ref<Lead | null>(null)
const note = ref('')
const saving = ref(false)
function open(l: Lead): void { cur.value = l; note.value = l.staffNote ?? '' }

async function save(patch: { status?: Status; staffNote?: string }): Promise<void> {
  if (!cur.value || saving.value) return
  saving.value = true
  try {
    const r = await adminFetch<Pick<Lead, 'status' | 'staffNote' | 'handledAt' | 'handlerName'>>(`/api/admin/leads/${cur.value.id}`, { method: 'PATCH', body: patch })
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
  <AdminTop title="Báo giá & gọi lại" />
  <main class="app-content">
    <div class="toolbar">
      <div class="tabs" role="tablist">
        <button v-for="(label, k) in KINDS" :key="k" role="tab" :aria-selected="k === kind" :class="{ active: k === kind }" @click="setQuery({ kind: k, status: undefined })">
          {{ label }}<template v-if="summary?.leads[k]"> · {{ summary.leads[k] }}</template>
        </button>
      </div>
      <select name="status" :value="status" aria-label="Trạng thái" @change="setQuery({ status: ($event.target as HTMLSelectElement).value || undefined })">
        <option value="">Mọi trạng thái</option>
        <option v-for="([, label], s) in STATUS" :key="s" :value="s">{{ label }}</option>
      </select>
    </div>

    <div class="panel" style="padding:6px 8px">
      <div class="table-scroll"><table class="data wide">
        <thead><tr><th>Gửi lúc</th><th>Khách</th><th>Nội dung</th><th>Trạng thái</th><th>Người xử lý</th></tr></thead>
        <tbody>
          <tr v-for="l in data?.rows" :key="l.id" class="row-link" tabindex="0" @click="open(l)" @keydown.enter="open(l)">
            <td>{{ dt(l.createdAt) }}</td>
            <td><b>{{ l.name || 'Chưa để tên' }}</b><span class="sub-muted mono">{{ l.phone }}</span></td>
            <td class="clip">
              <span v-if="l.productCode" class="mono">{{ l.productCode }}</span>
              <span v-if="l.who" class="sub-muted">{{ l.who }}</span>
              <span v-if="l.callWhen" class="sub-muted">Gọi: {{ l.callWhen }}</span>
              <span v-if="l.note" class="sub-muted">{{ l.note }}</span>
            </td>
            <td><span class="badge" :class="STATUS[l.status][0]">{{ STATUS[l.status][1] }}</span></td>
            <td>{{ l.handlerName ?? '—' }}<span v-if="l.handledAt" class="sub-muted">{{ dt(l.handledAt) }}</span></td>
          </tr>
          <tr v-if="data && !data.rows.length"><td colspan="5" class="empty-state">Không có yêu cầu phù hợp</td></tr>
        </tbody>
      </table></div>
    </div>
    <div v-if="pages > 1" class="row-flex" style="justify-content:center">
      <button class="btn btn-outline btn-sm" :disabled="page <= 1" @click="setQuery({ page: page - 1 })"><i class="ti ti-chevron-left" /> Trước</button>
      <span class="muted">Trang {{ page }} / {{ pages }}</span>
      <button class="btn btn-outline btn-sm" :disabled="page >= pages" @click="setQuery({ page: page + 1 })">Sau <i class="ti ti-chevron-right" /></button>
    </div>

    <AdminModal v-if="cur" :title="KINDS[cur.kind]" wide @close="cur = null">
      <div class="kv">
        <b>Gửi lúc</b><span>{{ dt(cur.createdAt) }}</span>
        <b>Tên</b><span>{{ cur.name || '—' }}</span>
        <b>Điện thoại</b><span><a class="mono link" :href="`tel:${cur.phone}`"><i class="ti ti-phone" /> {{ cur.phone }}</a></span>
        <template v-if="cur.who"><b>Là</b><span>{{ cur.who }}</span></template>
        <template v-if="cur.productCode"><b>Sản phẩm</b><span>
          <a v-if="cur.productSlug" class="link" :href="`/san-pham/${cur.productSlug}`" target="_blank" rel="noopener">{{ cur.productName }} <span class="mono">· {{ cur.productCode }}</span> <i class="ti ti-external-link" /></a>
          <template v-else><span class="mono">{{ cur.productCode }}</span> <span class="muted">(không tìm thấy mã)</span></template>
        </span></template>
        <template v-if="cur.callWhen"><b>Gọi lúc</b><span>{{ cur.callWhen }}</span></template>
        <template v-if="cur.note"><b>Khách ghi</b><span class="pre">{{ cur.note }}</span></template>
        <b>Trạng thái</b><span><span class="badge" :class="STATUS[cur.status][0]">{{ STATUS[cur.status][1] }}</span></span>
        <b>Người xử lý</b><span>{{ cur.handlerName ? `${cur.handlerName} · ${dt(cur.handledAt!)}` : 'Chưa có' }}</span>
      </div>
      <template v-if="can('leads.write')">
        <hr class="divider">
        <div class="row-flex">
          <button v-for="([, label], s) in STATUS" :key="s" class="btn btn-sm" :class="s === cur.status ? 'btn-primary' : 'btn-outline'" :disabled="saving || s === cur.status" @click="save({ status: s })">{{ label }}</button>
        </div>
        <div class="field" style="margin:14px 0 0">
          <label for="lead-note">Ghi chú xử lý</label>
          <textarea id="lead-note" v-model="note" rows="3" maxlength="2000" placeholder="Đã gọi, khách hẹn…" />
        </div>
        <div class="actions"><button class="btn btn-primary" :disabled="saving || note.trim() === (cur.staffNote ?? '')" @click="save({ staffNote: note })">Lưu ghi chú</button></div>
      </template>
      <p v-else-if="cur.staffNote" class="pre" style="margin-top:12px"><b>Ghi chú:</b> {{ cur.staffNote }}</p>
    </AdminModal>
  </main>
</template>

<style scoped>
.clip{max-width:340px}
.clip .sub-muted{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pre{white-space:pre-wrap;overflow-wrap:anywhere}
.link{text-decoration:underline}
</style>
