<script setup lang="ts">
// Khiếu nại. Luật BVQLNTD 2023: xác nhận tiếp nhận trong 03 ngày làm việc (Đ31), thương lượng trong 07 ngày làm việc (Đ57).
useSeoMeta({ title: 'Gửi khiếu nại', description: 'Gửi khiếu nại tới Techhomes: xác nhận tiếp nhận trong 03 ngày làm việc, thương lượng trong 07 ngày làm việc.' })
const TYPES = ['Đổi trả, hoàn tiền', 'Bảo hành', 'Giao hàng', 'Thanh toán, trả góp', 'Dữ liệu cá nhân', 'Khác'] as const
const route = useRoute()
const { toast } = useUi()
const myOrders = useMyOrders().list
const don = typeof route.query.don === 'string' ? route.query.don : ''
// Mã đơn từ link (?don=) vẫn hiện dù đơn đặt ở máy khác; server chỉ gắn nếu khớp SĐT.
const orderIds = computed(() => [...new Set([don, ...myOrders.value.map(o => o.id)].filter(Boolean))])

const blank = () => ({ order: don, type: TYPES[0] as string, name: '', phone: '', text: '', ok: false })
const f = ref(blank())
const err = ref({ name: false, phone: false, text: false, ok: false })
const busy = ref(false)
const done = ref<{ id: string; ackBy: string; negotiateBy: string } | null>(null)
const nameEl = ref<HTMLInputElement>()
const phoneEl = ref<HTMLInputElement>()
const textEl = ref<HTMLTextAreaElement>()
const okEl = ref<HTMLInputElement>()

async function submit(): Promise<void> {
  const v = f.value
  err.value = { name: v.name.trim().length < 2, phone: !PHONE_RE.test(cleanPhone(v.phone)), text: v.text.trim().length < 20, ok: !v.ok }
  const bad = [[err.value.name, nameEl], [err.value.phone, phoneEl], [err.value.text, textEl], [err.value.ok, okEl]] as const
  const firstBad = bad.find(([b]) => b)
  if (firstBad) return firstBad[1].value?.focus()
  busy.value = true
  try {
    done.value = await $fetch('/api/complaints', {
      method: 'POST',
      body: { orderId: v.order || undefined, type: v.type, name: v.name, phone: v.phone, content: v.text, consent: true },
    })
    f.value = blank()
  } catch (e: unknown) {
    toast(errMsg(e))
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="wrap">
    <div class="crumb"><NuxtLink to="/">Trang chủ</NuxtLink><span>/</span><span>Gửi khiếu nại</span></div>
    <div class="doclayout">
      <DocSide active="gui-kn" />
      <div class="doc">
        <h1>Gửi khiếu nại</h1>
        <div class="lawline">Luật BVQLNTD 2023: xác nhận tiếp nhận trong 03 ngày làm việc (Đ31), thương lượng trong 07 ngày làm việc (Đ57).</div>
        <form novalidate class="fs" style="margin-top:12px" @submit.prevent="submit">
          <div class="f2">
            <div class="field"><label for="kOrder">Mã đơn (nếu có)</label><select id="kOrder" v-model="f.order"><option value="">Không có / mua tại showroom</option><option v-for="id in orderIds" :key="id">{{ id }}</option></select></div>
            <div class="field"><label for="kType">Vấn đề</label><select id="kType" v-model="f.type"><option v-for="t in TYPES" :key="t">{{ t }}</option></select></div>
          </div>
          <div class="f2">
            <div class="field"><label for="kName">Họ tên</label><input id="kName" ref="nameEl" v-model="f.name" autocomplete="name" maxlength="100" :aria-invalid="err.name"><span class="err" :hidden="!err.name">Nhập họ tên.</span></div>
            <div class="field"><label for="kPhone">Số điện thoại</label><input id="kPhone" ref="phoneEl" v-model="f.phone" inputmode="tel" autocomplete="tel" :aria-invalid="err.phone"><span class="err" :hidden="!err.phone">Cần 10 chữ số, bắt đầu bằng 0.</span></div>
          </div>
          <div class="field"><label for="kText">Nội dung</label><textarea id="kText" ref="textEl" v-model="f.text" maxlength="3000" placeholder="Sản phẩm gì, lỗi thế nào, Quý khách muốn Techhomes làm gì" :aria-invalid="err.text" /><span class="err" :hidden="!err.text">Mô tả ít nhất 20 ký tự để Techhomes xử lý được ngay.</span></div>
          <label class="chk"><input ref="okEl" v-model="f.ok" type="checkbox"> <span>Tôi đồng ý cho Techhomes dùng thông tin này để giải quyết khiếu nại, theo <NuxtLink to="/chinh-sach/bao-mat" target="_blank">Chính sách bảo vệ dữ liệu cá nhân</NuxtLink>.</span></label>
          <span class="err" :hidden="!err.ok" style="color:var(--red);font-size:14px">Cần đồng ý để Techhomes liên hệ lại.</span>
          <div><button class="btn red" type="submit" :disabled="busy">Gửi khiếu nại</button></div>
        </form>
      </div>
    </div>
    <SheetPanel :open="!!done" title="Đã gửi khiếu nại" @close="done = null">
      <template v-if="done">
        <div class="done"><div class="okc"><Ico name="ok" /></div><b style="font-size:18px">Mã khiếu nại {{ done.id }}</b></div>
        <div class="kv"><span>Xác nhận tiếp nhận trước</span><b>{{ dmy(done.ackBy) }}</b><span>Bắt đầu thương lượng trước</span><b>{{ dmy(done.negotiateBy) }}</b></div>
        <p class="hint">Tính theo ngày làm việc (Thứ 2 – Thứ 6). Bản thật gửi mã này qua SMS / Zalo.</p>
      </template>
      <template #foot><NuxtLink class="btn" to="/don-hang">Xem trong Đơn hàng</NuxtLink></template>
    </SheetPanel>
  </div>
</template>
