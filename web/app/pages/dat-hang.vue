<script setup lang="ts">
// Đặt hàng một trang, không bắt tạo tài khoản. Thanh toán: tiền mặt khi nhận (TP.HCM) hoặc chuyển khoản VietQR.
// Trả góp qua Payoo là tuỳ chọn thêm trong báo giá (docs/specs/03) — chưa bật.
useSeoMeta({ title: 'Đặt hàng', robots: 'noindex' })
const cart = useCart()
const { toast } = useUi()
const { remember } = useMyOrders()
const mounted = ref(false)
onMounted(() => { mounted.value = true })

const tomorrow = () => new Date(Date.now() + 86_400_000).toISOString().slice(0, 10)
const f = reactive({ name: '', phone: '', email: '', area: 'hcm1' as AreaKey, address: '', note: '', pay: 'cod' as PayKey,
  inv: false, company: '', tax: '', consent: false, ins: false, insIds: [] as number[], insDate: tomorrow(), insSlot: 'Sáng 8:00 – 12:00' })
const err = reactive<Record<string, boolean>>({})
const formErr = ref('')
const busy = ref(false)

const area = computed(() => AREAS.find(a => a.k === f.area)!)
watch(area, a => { if (!a.hcm && f.pay === 'cod') f.pay = 'bank' })
const canInstall = computed(() => cart.lines.value.some(l => installFee(l) > 0))
watch(() => f.ins, on => { if (on && !f.insIds.length) f.insIds = cart.lines.value.filter(l => installFee(l) > 0).map(l => l.id) })
const insFeeTotal = computed(() => f.ins ? cart.lines.value.filter(l => f.insIds.includes(l.id)).reduce((s, l) => s + installFee(l) * l.qty, 0) : 0)
const PAYS = computed(() => [
  { k: 'cod' as const, t: 'Tiền mặt khi nhận', d: 'Kiểm hàng rồi mới trả.', ok: area.value.hcm, why: 'Chỉ áp dụng trong TP.HCM.' },
  { k: 'bank' as const, t: 'Chuyển khoản QR', d: 'Sau khi đặt, trang đơn hiện mã VietQR có sẵn số tiền và nội dung là mã đơn.', ok: true, why: '' },
])

function check(): boolean {
  const ok = (k: string, v: boolean) => { err[k] = !v }
  ok('name', f.name.trim().length >= 2)
  ok('phone', PHONE_RE.test(cleanPhone(f.phone)))
  ok('email', !f.email.trim() || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email.trim()))
  ok('address', f.address.trim().length >= 6)
  ok('company', !f.inv || f.company.trim().length >= 3)
  ok('tax', !f.inv || TAX_RE.test(f.tax.replace(/[\s-]/g, '')))
  ok('consent', f.consent)
  ok('insDate', !f.ins || f.insDate >= tomorrow())
  ok('insIds', !f.ins || f.insIds.length > 0)
  const n = Object.values(err).filter(Boolean).length
  formErr.value = n ? `Còn ${n} chỗ cần sửa trước khi đặt hàng.` : ''
  if (n) nextTick(() => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus())
  return !n
}

async function place(): Promise<void> {
  if (busy.value || !check()) return
  busy.value = true
  try {
    const r = await $fetch<{ id: string; phone: string }>('/api/orders', { method: 'POST', body: {
      items: cart.lines.value.map(l => ({ id: l.id, qty: l.qty })),
      name: f.name, phone: f.phone, email: f.email, area: f.area, address: f.address, note: f.note, pay: f.pay,
      invoice: f.inv ? { company: f.company, tax: f.tax } : null,
      install: f.ins ? { ids: f.insIds, date: f.insDate, slot: f.insSlot } : null,
      consent: f.consent,
    } })
    remember({ id: r.id, phone: r.phone, at: Date.now(), total: cart.total.value + insFeeTotal.value })
    cart.clear()
    await navigateTo({ path: `/don-hang/${r.id}`, query: { sdt: r.phone } })
  } catch (e: unknown) {
    formErr.value = errMsg(e)
    toast(formErr.value)
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="wrap">
    <div class="crumb"><NuxtLink to="/">Trang chủ</NuxtLink><span>/</span><span>Đặt hàng</span></div>
    <div v-if="mounted && !cart.lines.value.length" class="result"><h1>Giỏ hàng đang trống</h1><p class="hint">Chọn sản phẩm trước khi đặt hàng.</p><p><NuxtLink class="btn" to="/san-pham">Xem sản phẩm</NuxtLink></p></div>
    <section v-else class="co">
      <form novalidate @submit.prevent="place"><h1>Đặt hàng</h1>
        <div v-if="formErr" class="formerr" role="alert">{{ formErr }}</div>
        <fieldset class="fs"><legend>Người nhận</legend>
          <div class="f2">
            <div class="field"><label for="fName">Họ tên</label><input id="fName" v-model="f.name" autocomplete="name" :aria-invalid="!!err.name"><span v-if="err.name" class="err">Nhập họ tên người nhận.</span></div>
            <div class="field"><label for="fPhone">Số điện thoại</label><input id="fPhone" v-model="f.phone" inputmode="tel" autocomplete="tel" :aria-invalid="!!err.phone"><span v-if="err.phone" class="err">Cần 10 chữ số, bắt đầu bằng 0.</span></div>
          </div>
          <div class="field"><label for="fEmail">Email (không bắt buộc)</label><input id="fEmail" v-model="f.email" type="email" autocomplete="email" :aria-invalid="!!err.email"><span v-if="err.email" class="err">Email chưa đúng dạng.</span></div>
        </fieldset>
        <fieldset class="fs"><legend>Giao hàng</legend>
          <div class="field"><label for="fArea">Khu vực</label><select id="fArea" v-model="f.area"><option v-for="a in AREAS" :key="a.k" :value="a.k">{{ a.l }} · {{ a.days }}</option></select></div>
          <div class="field"><label for="fAddr">Địa chỉ</label><input id="fAddr" v-model="f.address" autocomplete="street-address" placeholder="Số nhà, đường, phường/xã" :aria-invalid="!!err.address"><span v-if="err.address" class="err">Nhập địa chỉ nhận hàng.</span></div>
          <div class="field"><label for="fNote">Ghi chú (không bắt buộc)</label><input id="fNote" v-model="f.note" placeholder="Giờ nhận, thang hàng…"></div>
        </fieldset>
        <fieldset v-if="canInstall" class="fs"><legend>Lắp đặt</legend>
          <label class="chk"><input v-model="f.ins" type="checkbox"> <span>Đặt lịch lắp đặt luôn · thợ Techhomes lắp tại địa chỉ giao hàng</span></label>
          <div v-if="f.ins" class="insbox">
            <InstallPick v-model:ids="f.insIds" v-model:date="f.insDate" v-model:slot="f.insSlot" :items="cart.lines.value" :date-err="!!err.insDate" />
            <p v-if="err.insIds" class="err" style="color:var(--red)">Chọn ít nhất một sản phẩm cần lắp.</p>
          </div>
        </fieldset>
        <fieldset class="fs"><legend>Thanh toán</legend>
          <div class="pm" role="radiogroup">
            <button v-for="o in PAYS" :key="o.k" type="button" class="opt" role="radio" :aria-checked="f.pay === o.k" :aria-disabled="!o.ok"
              @click="o.ok ? (f.pay = o.k) : toast(o.why)"><span class="dot" /><span><b>{{ o.t }}</b><small>{{ o.ok ? o.d : o.why }}</small></span></button>
          </div>
        </fieldset>
        <fieldset class="fs"><legend>Hóa đơn và đồng ý</legend>
          <label class="chk"><input v-model="f.inv" type="checkbox"> Xuất hóa đơn công ty</label>
          <div v-if="f.inv" class="f2">
            <div class="field"><label for="fCo">Tên công ty</label><input id="fCo" v-model="f.company" :aria-invalid="!!err.company"><span v-if="err.company" class="err">Nhập tên công ty.</span></div>
            <div class="field"><label for="fTax">Mã số thuế</label><input id="fTax" v-model="f.tax" inputmode="numeric" :aria-invalid="!!err.tax"><span v-if="err.tax" class="err">Mã số thuế gồm 10 hoặc 13 chữ số.</span></div>
          </div>
          <label class="chk"><input id="fConsent" v-model="f.consent" type="checkbox" :aria-invalid="!!err.consent"> <span>Tôi đồng ý cho Techhomes xử lý dữ liệu cá nhân để giao hàng, xuất hóa đơn, bảo hành theo <NuxtLink to="/chinh-sach/bao-mat" target="_blank">Chính sách bảo vệ dữ liệu cá nhân</NuxtLink>.</span></label>
          <span v-if="err.consent" class="err" style="color:var(--red);font-size:14px">Cần đồng ý để Techhomes giao được hàng.</span>
        </fieldset>
      </form>
      <aside class="osum"><h2>Đơn hàng</h2>
        <div v-for="l in cart.lines.value" :key="l.id" class="citem"><img :src="l.image" alt="">
          <div><div style="font-weight:500;line-height:1.3">{{ l.name }}</div><small>Mã {{ l.code }}</small>
            <div class="qty" style="margin-top:4px"><button type="button" aria-label="Bớt" style="height:30px;width:30px" @click="cart.setQty(l.id, l.qty - 1)">−</button><input :value="l.qty" :name="`qty-${l.id}`" readonly aria-label="Số lượng" style="width:28px"><button type="button" aria-label="Thêm" style="height:30px;width:30px" @click="cart.setQty(l.id, l.qty + 1)">+</button></div></div>
          <b class="num">{{ money(l.price * l.qty) }}</b></div>
        <div class="sum">
          <div><span>Tạm tính</span><span class="num">{{ money(cart.total.value) }}</span></div>
          <div><span>Phí giao ({{ area.days }})</span><span><template v-if="area.hcm"><mark>theo chính sách</mark></template><template v-else>Báo khi xác nhận</template></span></div>
          <div v-if="insFeeTotal"><span>Lắp đặt</span><span class="num">{{ money(insFeeTotal) }}</span></div>
          <div class="big"><span>Tổng</span><span class="num">{{ money(cart.total.value + insFeeTotal) }}</span></div><small>Giá đã gồm VAT</small>
        </div>
        <button class="btn red" :disabled="busy" @click="place">{{ busy ? 'Đang gửi…' : 'Đặt hàng' }}</button>
        <p class="hint">Techhomes gọi xác nhận trước khi giao. <NuxtLink to="/chinh-sach/doi-tra" target="_blank">Đổi trả</NuxtLink> · <NuxtLink to="/chinh-sach/van-chuyen" target="_blank">Vận chuyển</NuxtLink></p>
      </aside>
    </section>
  </div>
</template>
