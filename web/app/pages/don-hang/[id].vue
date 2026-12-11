<script setup lang="ts">
interface OrderItem { id: number; code: string; name: string; price: number; qty: number; slug: string; images: string[]; type: string; category: string }
interface Order {
  id: string; createdAt: string; status: string; pay: PayKey; name: string; phone: string; area: string; address: string
  subtotal: number; installFee: number; total: number; items: OrderItem[]
  install: { lines: { id: number; name: string; qty: number; fee: number }[]; date: string; slot: string; address: string; status: string } | null
}
useSeoMeta({ title: 'Đơn hàng', robots: 'noindex' })
const route = useRoute()
const id = String(route.params.id)
const phone = ref(typeof route.query.sdt === 'string' ? route.query.sdt : '')
const { toast } = useUi()
const { data: o, error, refresh } = await useFetch<Order>(`/api/orders/${encodeURIComponent(id)}`, { query: { phone }, immediate: !!phone.value, server: false })

const st = computed(() => ORDER_STATUS[o.value?.status ?? 'new'] ?? ORDER_STATUS.new!)
const gone = computed(() => o.value?.status === 'cancel')
const canCancel = computed(() => ['new', 'bank-wait'].includes(o.value?.status ?? ''))
const canIns = computed(() => !!o.value && !gone.value && !o.value.install && o.value.items.some(i => installFee(i) > 0))
const transferNote = computed(() => o.value?.id.replace(/[^A-Za-z0-9]/g, '') ?? '')

async function cancel(): Promise<void> {
  if (!o.value || !confirm(`Huỷ đơn ${o.value.id}? Đơn còn chờ xác nhận nên huỷ được ngay.`)) return
  try { await $fetch(`/api/orders/${o.value.id}/cancel`, { method: 'POST', body: { phone: phone.value } }); toast('Đã huỷ đơn ' + o.value.id); await refresh() } catch (e: unknown) { toast(errMsg(e)) }
}

const insOpen = ref(false)
const ins = reactive({ ids: [] as number[], date: new Date(Date.now() + 86_400_000).toISOString().slice(0, 10), slot: 'Sáng 8:00 – 12:00', address: '' })
const insErr = reactive({ date: false, address: false })
function openIns(): void {
  if (!o.value) return
  ins.ids = o.value.items.filter(i => installFee(i) > 0).map(i => i.id)
  ins.address = o.value.address
  insOpen.value = true
}
async function saveIns(): Promise<void> {
  insErr.address = ins.address.trim().length < 6
  insErr.date = ins.date < new Date(Date.now() + 86_400_000).toISOString().slice(0, 10)
  if (insErr.address || insErr.date) return
  if (!ins.ids.length) return toast('Chọn ít nhất một sản phẩm cần lắp')
  try {
    await $fetch(`/api/orders/${id}/install`, { method: 'POST', body: { ...ins, phone: phone.value } })
    insOpen.value = false
    toast('Đã gửi yêu cầu lắp đặt · chờ xếp lịch')
    await refresh()
  } catch (e: unknown) { toast(errMsg(e)) }
}
</script>

<template>
  <div class="wrap">
    <div v-if="!phone || error" class="result">
      <h1>Xem đơn {{ id }}</h1>
      <p class="hint">{{ error ? errMsg(error) : 'Nhập số điện thoại đặt hàng để xem đơn.' }}</p>
      <p><NuxtLink class="btn" to="/don-hang">Tra cứu đơn hàng</NuxtLink></p>
    </div>
    <div v-else-if="!o" class="result"><p class="hint">Đang tải đơn…</p></div>
    <div v-else class="result">
      <div class="head">
        <div class="okc" :style="gone ? 'background:var(--red-wash);color:var(--red)' : ''"><Ico :name="gone ? 'x' : 'ok'" /></div>
        <div><h1>{{ gone ? 'Đơn đã huỷ' : 'Đã nhận đơn hàng' }}</h1><span class="status" :class="st[0]">{{ st[1] }}</span></div>
      </div>
      <div class="kv">
        <span>Mã đơn</span><b class="num">{{ o.id }}</b>
        <span>Ngày đặt</span><span style="color:var(--ink)">{{ dmy(o.createdAt) }}</span>
        <span>Người nhận</span><span style="color:var(--ink)">{{ o.name }} · {{ o.phone }}</span>
        <span>Địa chỉ</span><span style="color:var(--ink)">{{ o.address }}</span>
        <span>Thanh toán</span><span style="color:var(--ink)">{{ PAY_NAME[o.pay] }}</span>
        <span>Sản phẩm</span><span style="color:var(--ink)"><template v-for="(i, k) in o.items" :key="i.id"><NuxtLink :to="`/san-pham/${i.slug}`">{{ i.name }}</NuxtLink> × {{ i.qty }}<template v-if="k < o.items.length - 1">, </template></template></span>
        <span>Tổng</span><b class="num">{{ money(o.total) }}</b>
      </div>
      <div v-if="o.status === 'bank-wait'" class="sum">
        <div><span>Mã VietQR</span><mark>tạo khi có tài khoản công ty</mark></div>
        <div><span>Nội dung chuyển khoản</span><b class="num">{{ transferNote }}</b></div>
        <div><span>Số tiền</span><b class="num">{{ money(o.total) }}</b></div>
        <small>Giữ nguyên nội dung để kế toán đối chiếu nhanh khi tiền về.</small>
      </div>
      <div v-if="!gone" class="track" :style="o.install ? 'grid-template-columns:repeat(5,1fr)' : ''">
        <div class="on">Đã đặt</div><div :class="{ on: !['new', 'bank-wait'].includes(o.status) }">Gọi xác nhận</div>
        <div :class="{ on: ['shipping', 'done'].includes(o.status) }">Đang giao</div><div :class="{ on: o.status === 'done' }">Đã nhận</div><div v-if="o.install">Đã lắp</div>
      </div>
      <div v-if="o.install" class="sum">
        <div><span><Ico name="tool" /> Lắp đặt</span><span class="status wait">{{ o.install.status }}</span></div>
        <div><span>Ngày mong muốn</span><b>{{ dmy(o.install.date) }} · {{ o.install.slot }}</b></div>
        <div><span>Thiết bị</span><span>{{ o.install.lines.map(l => `${l.name} × ${l.qty}`).join(', ') }}</span></div>
        <div><span>Địa chỉ</span><span>{{ o.install.address }}</span></div>
        <div><span>Phí lắp</span><b class="num">{{ money(o.installFee) }}</b></div>
        <small>Điều phối gọi chốt giờ. Sau khi lắp xong, đây hiện tên thợ, ảnh nghiệm thu và phiếu bảo hành điện tử.</small>
      </div>
      <div class="ctas">
        <button v-if="canIns" class="btn" @click="openIns"><Ico name="tool" /> Đặt lịch lắp đặt</button>
        <button v-if="canCancel" class="btn ghost" @click="cancel">Huỷ đơn</button>
        <NuxtLink class="btn ghost" to="/don-hang">Tra cứu đơn khác</NuxtLink>
        <NuxtLink v-if="!gone" class="btn ghost" :to="{ path: '/khieu-nai', query: { don: o.id } }">Gửi khiếu nại về đơn này</NuxtLink>
      </div>
      <p v-if="!gone && !canCancel" class="hint">Đơn đã xác nhận nên không tự huỷ được trên web. Cần đổi, huỷ: gọi {{ COMPANY.phone }}.</p>
    </div>
    <SheetPanel :open="insOpen" title="Đặt lịch lắp đặt" @close="insOpen = false">
      <template v-if="o">
        <p class="hint">Đơn {{ o.id }} · chọn thiết bị cần lắp, ngày và buổi.</p>
        <InstallPick v-model:ids="ins.ids" v-model:date="ins.date" v-model:slot="ins.slot" :items="o.items" :date-err="insErr.date">
          <div class="field"><label for="iAddr">Địa chỉ lắp</label><input id="iAddr" v-model="ins.address" :aria-invalid="insErr.address"><span v-if="insErr.address" class="err">Nhập địa chỉ lắp.</span></div>
        </InstallPick>
      </template>
      <template #foot><button class="btn red" @click="saveIns">Gửi yêu cầu lắp đặt</button></template>
    </SheetPanel>
  </div>
</template>
