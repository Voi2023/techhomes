<script setup lang="ts">
// Lịch lắp đặt: đơn có lắp, nhóm theo ngày. Chờ xếp lịch → Đã xếp lịch (tên thợ, ngày, buổi) → Đã lắp. Ghi cần install.write.
definePageMeta({ layout: 'admin', middleware: 'admin', perm: 'orders.view' })
interface Row {
  id: string; name: string; phone: string; area: string; status: string
  install: { lines: { id: number; name: string; qty: number }[]; date: string; slot: string; address: string; status: string; tech?: string }
}

// Khoá trên URL (?status=pending từ Tổng quan) → trạng thái lưu trong đơn.
const STATUS: Record<string, [label: string, badge: string]> = {
  pending: ['Chờ xếp lịch', 'amber'], scheduled: ['Đã xếp lịch', 'blue'], done: ['Đã lắp', 'green'], cancel: ['Đã huỷ', 'gray'],
}
const BADGE = Object.fromEntries(Object.values(STATUS))

const route = useRoute()
const can = useCan()
const status = ref(String(route.query.status ?? ''))
const { data, error, refresh } = await useAsyncData('admin-installs', () =>
  adminFetch<{ rows: Row[]; counts: Record<string, number> }>('/api/admin/installs', { query: STATUS[status.value] ? { status: STATUS[status.value]![0] } : {} }), { watch: [status] })
watch(status, v => navigateTo({ query: v ? { status: v } : {} }, { replace: true }))

const tabs = computed(() => {
  const c = data.value?.counts ?? {}
  return [['', 'Tất cả', Object.values(c).reduce((s, n) => s + n, 0)], ...Object.entries(STATUS).map(([k, [l]]) => [k, l, c[l] ?? 0])] as [string, string, number][]
})
const days = computed(() => {
  const g = new Map<string, Row[]>()
  for (const r of data.value?.rows ?? []) g.set(r.install.date, [...(g.get(r.install.date) ?? []), r])
  return [...g]
})
const dayName = (d: string): string => `${['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'][new Date(d + 'T00:00:00').getDay()]} · ${dmy(d)}`

const edit = ref<Row | null>(null)
const form = reactive({ tech: '', date: '', slot: SLOTS[0] as string })
const busy = ref(false)
function openEdit(r: Row): void {
  Object.assign(form, { tech: r.install.tech ?? '', date: r.install.date, slot: r.install.slot })
  edit.value = r
}
async function patch(id: string, body: Record<string, string>, ok: string): Promise<boolean> {
  busy.value = true
  try {
    await adminFetch(`/api/admin/installs/${encodeURIComponent(id)}`, { method: 'PATCH', body })
    adminToast(ok)
    return true
  } catch (e: unknown) {
    adminToast(errMsg(e))
    return false
  } finally {
    busy.value = false
    await Promise.all([refresh(), refreshSummary()])
  }
}
async function saveEdit(): Promise<void> {
  if (!edit.value) return
  if (form.tech.trim().length < 2) return adminToast('Nhập tên thợ lắp.')
  if (!form.date) return adminToast('Chọn ngày lắp.')
  if (await patch(edit.value.id, { status: 'Đã xếp lịch', tech: form.tech.trim(), date: form.date, slot: form.slot }, `Đã xếp lịch ${edit.value.id}`)) edit.value = null
}
async function markDone(r: Row): Promise<void> {
  if (confirm(`Xác nhận đã lắp xong đơn ${r.id}?`)) await patch(r.id, { status: 'Đã lắp' }, `Đơn ${r.id}: đã lắp xong`)
}
</script>

<template>
  <AdminTop title="Lịch lắp đặt" />
  <main class="app-content">
    <div class="toolbar">
      <div class="tabs" role="tablist" aria-label="Trạng thái lắp đặt" style="flex-wrap:wrap">
        <button v-for="[k, l, n] in tabs" :key="k" role="tab" :aria-selected="status === k" :class="{ active: status === k }" @click="status = k">{{ l }} · {{ n }}</button>
      </div>
    </div>
    <p v-if="error" class="box-note">{{ errMsg(error) }}</p>
    <div v-if="data && !days.length" class="panel empty-state">Không có lịch lắp ở trạng thái này</div>
    <section v-for="[d, rows] in days" :key="d" class="panel" style="padding:14px 8px">
      <h2 style="padding:0 12px"><span><i class="ti ti-calendar-event" /> {{ dayName(d) }}</span><span class="badge gray">{{ rows.length }} việc</span></h2>
      <div class="table-scroll"><table class="data wide">
        <thead><tr><th>Buổi</th><th>Đơn · khách</th><th>Thiết bị · địa chỉ</th><th>Thợ</th><th>Trạng thái</th><th v-if="can('install.write')" /></tr></thead>
        <tbody>
          <tr v-for="r in rows" :key="r.id">
            <td style="white-space:nowrap">{{ r.install.slot }}</td>
            <td><NuxtLink class="mono" :to="`/admin/don-hang/${encodeURIComponent(r.id)}`"><b>{{ r.id }}</b></NuxtLink><span class="sub-muted">{{ r.name }} · <a :href="`tel:${r.phone}`">{{ r.phone }}</a></span></td>
            <td style="max-width:340px">{{ r.install.lines.map(l => `${l.name} × ${l.qty}`).join(', ') }}<span class="sub-muted">{{ r.install.address }}</span></td>
            <td>{{ r.install.tech ?? '—' }}</td>
            <td><span class="badge" :class="BADGE[r.install.status]">{{ r.install.status }}</span></td>
            <td v-if="can('install.write')" class="right" style="white-space:nowrap">
              <template v-if="r.status !== 'cancel'">
                <button v-if="r.install.status === 'Chờ xếp lịch'" class="btn btn-primary btn-sm" :disabled="busy" @click="openEdit(r)"><i class="ti ti-calendar-plus" /> Xếp lịch</button>
                <template v-else-if="r.install.status === 'Đã xếp lịch'">
                  <button class="btn btn-outline btn-sm" :disabled="busy" @click="openEdit(r)">Sửa lịch</button>
                  <button class="btn btn-primary btn-sm" :disabled="busy" style="margin-left:6px" @click="markDone(r)"><i class="ti ti-check" /> Đã lắp</button>
                </template>
              </template>
            </td>
          </tr>
        </tbody>
      </table></div>
    </section>

    <AdminModal v-if="edit" :title="`Xếp lịch lắp · ${edit.id}`" @close="edit = null">
      <p class="sub">{{ edit.name }} · {{ edit.phone }} · {{ edit.install.address }}</p>
      <div class="field"><label for="tech">Thợ lắp</label><input id="tech" v-model="form.tech" maxlength="100" placeholder="Tên thợ" autocomplete="off"></div>
      <div class="field"><label for="idate">Ngày lắp</label><input id="idate" v-model="form.date" type="date"></div>
      <div class="field"><label for="islot">Buổi</label><select id="islot" v-model="form.slot"><option v-for="s in SLOTS" :key="s">{{ s }}</option></select></div>
      <div class="actions">
        <button class="btn btn-outline" @click="edit = null">Đóng</button>
        <button class="btn btn-primary" :disabled="busy" @click="saveEdit">Lưu lịch</button>
      </div>
    </AdminModal>
  </main>
</template>
