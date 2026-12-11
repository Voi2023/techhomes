<script setup lang="ts">
// Chi tiết đơn: hàng, khách, lắp đặt, ghi chú nội bộ, nhật ký, nút chuyển trạng thái (cần orders.write).
definePageMeta({ layout: 'admin', middleware: 'admin', perm: 'orders.view' })
interface Install { lines: { id: number; name: string; qty: number; fee: number }[]; date: string; slot: string; address: string; status: string; tech?: string }
interface Order {
  id: string; createdAt: string; status: string; pay: PayKey; name: string; phone: string; email: string | null; area: string; address: string
  note: string | null; invoice: { company: string; tax: string } | null; subtotal: number; installFee: number; total: number
  install: Install | null; staffNote: string | null
  items: { id: number; code: string; name: string; price: number; qty: number; slug: string; images: string[] }[]
  log: { id: number; at: string; who: string | null; action: string; detail: Record<string, string> | null }[]
}

// Nút cho từng trạng thái đích; trạng thái nào được bấm lấy từ ORDER_NEXT (server kiểm cùng bảng).
const ACTION: Record<string, [label: string, icon: string]> = {
  confirmed: ['Xác nhận đơn', 'ti-phone-check'], paid: ['Đã nhận tiền', 'ti-cash'], shipping: ['Giao hàng', 'ti-truck-delivery'], done: ['Khách đã nhận', 'ti-circle-check'],
}

const route = useRoute()
const id = String(route.params.id)
const can = useCan()
const { data: o, error, refresh } = await useAsyncData(`admin-order-${id}`, () => adminFetch<Order>(`/api/admin/orders/${encodeURIComponent(id)}`))
useHead({ title: `Đơn ${id}` })

const note = ref('')
watch(o, v => { note.value = v?.staffNote ?? '' }, { immediate: true })
const busy = ref(false)
const cancelOpen = ref(false)
const reason = ref('')

const label = (s: string): string => ORDER_STATUS[s]?.[1] ?? s
const when = (d: string): string => new Date(d).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Asia/Ho_Chi_Minh' })
const areaName = (k: string): string => AREAS.find(a => a.k === k)?.l ?? k
const actions = computed(() => (o.value && can('orders.write') ? (ORDER_NEXT[o.value.status] ?? []).filter(t => ACTION[t]).map(t => [t, ...ACTION[t]!] as const) : []))
const canCancel = computed(() => !!o.value && can('orders.write') && (ORDER_NEXT[o.value.status] ?? []).includes('cancel'))

function logText(a: Order['log'][number]): [string, string] {
  const d = a.detail ?? {}
  if (a.action === 'order.status') return [`${label(d.from ?? '')} → ${label(d.to ?? '')}`, d.reason ? `Lý do: ${d.reason}` : '']
  if (a.action === 'order.note') return ['Sửa ghi chú nội bộ', d.note ?? '']
  if (a.action === 'install.update') return [`Lắp đặt: ${d.status}`, [d.tech, d.date && dmy(d.date), d.slot].filter(Boolean).join(' · ')]
  return [a.action, '']
}

async function send(body: Record<string, string>, ok: string): Promise<boolean> {
  busy.value = true
  try {
    await adminFetch(`/api/admin/orders/${encodeURIComponent(id)}`, { method: 'PATCH', body })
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
async function move(to: string, text: string): Promise<void> {
  if (!confirm(`${text} cho đơn ${id}?`)) return
  await send({ status: to }, `Đơn ${id}: ${label(to)}`)
}
async function doCancel(): Promise<void> {
  if (reason.value.trim().length < 3) return adminToast('Nhập lý do huỷ đơn.')
  if (await send({ status: 'cancel', reason: reason.value.trim() }, `Đã huỷ đơn ${id}`)) { cancelOpen.value = false; reason.value = '' }
}
const saveNote = () => send({ staffNote: note.value }, 'Đã lưu ghi chú')
</script>

<template>
  <AdminTop :title="`Đơn ${id}`">
    <NuxtLink class="btn btn-outline btn-sm" to="/admin/don-hang"><i class="ti ti-arrow-left" /> Danh sách</NuxtLink>
  </AdminTop>
  <main class="app-content">
    <p v-if="error" class="box-note">{{ errMsg(error) }}</p>
    <template v-if="o">
      <div class="panel">
        <div class="row-flex" style="justify-content:space-between">
          <div class="row-flex"><b class="mono" style="font-size:16px">{{ o.id }}</b><span class="badge" :class="ORDER_BADGE[o.status]">{{ label(o.status) }}</span></div>
          <div v-if="actions.length || canCancel" class="row-flex">
            <button v-for="[to, text, icon] in actions" :key="to" class="btn btn-primary btn-sm" :disabled="busy" @click="move(to, text)"><i class="ti" :class="icon" /> {{ text }}</button>
            <button v-if="canCancel" class="btn btn-outline btn-sm" :disabled="busy" @click="cancelOpen = true"><i class="ti ti-x" /> Huỷ đơn</button>
          </div>
        </div>
        <p class="muted" style="margin:6px 0 0;font-size:13px">Đặt lúc {{ when(o.createdAt) }} · {{ PAY_NAME[o.pay] }}</p>
      </div>

      <div class="grid-2">
        <div>
          <div class="panel">
            <h2><span><i class="ti ti-package" /> Sản phẩm</span></h2>
            <div class="table-scroll"><table class="data">
              <tbody>
                <tr v-for="i in o.items" :key="i.id">
                  <td><div class="row-flex" style="flex-wrap:nowrap"><img v-if="i.images[0]" class="th-img" :src="i.images[0]" alt=""><span><NuxtLink :to="`/san-pham/${i.slug}`" target="_blank">{{ i.name }}</NuxtLink><span class="sub-muted mono">{{ i.code }} · {{ money(i.price) }}</span></span></div></td>
                  <td class="right">× {{ i.qty }}</td>
                  <td class="right"><b>{{ money(i.price * i.qty) }}</b></td>
                </tr>
              </tbody>
            </table></div>
            <hr class="divider">
            <div class="kv">
              <span class="muted">Tạm tính</span><span>{{ money(o.subtotal) }}</span>
              <span class="muted">Phí lắp đặt</span><span>{{ money(o.installFee) }}</span>
              <span class="muted">Khách trả</span><b style="color:var(--ink)">{{ money(o.total) }}</b>
            </div>
          </div>
          <div v-if="o.install" class="panel">
            <h2><span><i class="ti ti-tool" /> Lắp đặt</span><NuxtLink class="btn btn-outline btn-sm" to="/admin/lich-lap">Lịch lắp đặt</NuxtLink></h2>
            <div class="kv">
              <span class="muted">Trạng thái</span><span><span class="badge" :class="INSTALL_BADGE[o.install.status]">{{ o.install.status }}</span></span>
              <span class="muted">Ngày</span><span>{{ dmy(o.install.date) }} · {{ o.install.slot }}</span>
              <span v-if="o.install.tech" class="muted">Thợ</span><span v-if="o.install.tech">{{ o.install.tech }}</span>
              <span class="muted">Thiết bị</span><span>{{ o.install.lines.map(l => `${l.name} × ${l.qty}`).join(', ') }}</span>
              <span class="muted">Địa chỉ lắp</span><span>{{ o.install.address }}</span>
            </div>
          </div>
        </div>

        <div>
          <div class="panel">
            <h2><span><i class="ti ti-user" /> Khách hàng</span></h2>
            <div class="kv">
              <span class="muted">Tên</span><span>{{ o.name }}</span>
              <span class="muted">Điện thoại</span><a :href="`tel:${o.phone}`">{{ o.phone }}</a>
              <template v-if="o.email"><span class="muted">Email</span><span>{{ o.email }}</span></template>
              <span class="muted">Khu vực</span><span>{{ areaName(o.area) }}</span>
              <span class="muted">Địa chỉ</span><span>{{ o.address }}</span>
              <template v-if="o.note"><span class="muted">Khách ghi chú</span><span>{{ o.note }}</span></template>
              <span class="muted">Hoá đơn</span><span>{{ o.invoice ? `${o.invoice.company} · MST ${o.invoice.tax}` : 'Không lấy hoá đơn công ty' }}</span>
            </div>
          </div>
          <div class="panel">
            <h2><span><i class="ti ti-notes" /> Ghi chú nội bộ</span></h2>
            <div class="field" style="margin-bottom:10px">
              <label for="staffNote" class="sr-only">Ghi chú nội bộ</label>
              <textarea id="staffNote" v-model="note" rows="3" maxlength="2000" :readonly="!can('orders.write')" placeholder="Khách không thấy ghi chú này" />
            </div>
            <button v-if="can('orders.write')" class="btn btn-outline btn-sm" :disabled="busy || note === (o.staffNote ?? '')" @click="saveNote">Lưu ghi chú</button>
          </div>
          <div class="panel">
            <h2><span><i class="ti ti-history" /> Diễn biến</span></h2>
            <ul class="timeline">
              <li><div class="t-status">Khách đặt hàng</div><div class="t-meta">{{ when(o.createdAt) }} · website</div></li>
              <li v-for="a in o.log" :key="a.id">
                <div class="t-status">{{ logText(a)[0] }}</div>
                <div class="t-meta">{{ when(a.at) }} · {{ a.who ?? 'Hệ thống' }}</div>
                <div v-if="logText(a)[1]" style="font-size:12.5px">{{ logText(a)[1] }}</div>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </template>

    <AdminModal v-if="cancelOpen" :title="`Huỷ đơn ${id}`" @close="cancelOpen = false">
      <p class="sub">Lịch lắp đặt (nếu có) chuyển sang Đã huỷ. Không hoàn tác được.</p>
      <div class="field">
        <label for="cancelReason">Lý do huỷ</label>
        <textarea id="cancelReason" v-model="reason" rows="3" maxlength="500" placeholder="VD: Khách đổi ý, gọi lại xác nhận lúc 10:20" />
      </div>
      <div class="actions">
        <button class="btn btn-outline" @click="cancelOpen = false">Đóng</button>
        <button class="btn btn-primary" :disabled="busy" @click="doCancel">Huỷ đơn</button>
      </div>
    </AdminModal>
  </main>
</template>

<style scoped>
.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
</style>
