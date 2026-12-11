<script setup lang="ts">
// Sheet toàn site: giỏ hàng · nhận báo giá (lead) · gọi lại. Lead và gọi lại gửi về /api/leads → Telegram nhóm bán hàng.
const { sheet, close, toast } = useUi()
const cart = useCart()
const title = computed(() => ({ cart: 'Giỏ hàng', lead: sheet.value?.product ? 'Nhận báo giá sản phẩm' : 'Nhận bố trí & báo giá trọn bộ', callback: 'Gọi lại cho tôi' }[sheet.value?.kind ?? 'cart']))

const f = reactive({ name: '', phone: '', who: 'Chủ nhà đang làm bếp', note: '', when: 'Càng sớm càng tốt', about: '', ok: false })
const phoneErr = ref(false)
const sent = ref('')
const busy = ref(false)
watch(() => sheet.value?.kind, () => { sent.value = ''; phoneErr.value = false })

async function send(): Promise<void> {
  const kind = sheet.value?.kind
  phoneErr.value = !PHONE_RE.test(cleanPhone(f.phone))
  if (phoneErr.value) return
  if (kind === 'lead' && !f.ok) return toast('Cần đồng ý để Techhomes gọi lại')
  busy.value = true
  try {
    await $fetch('/api/leads', {
      method: 'POST',
      body: kind === 'lead'
        ? { kind: 'quote', name: f.name, phone: f.phone, who: f.who, note: f.note, productCode: sheet.value?.product?.code, consent: f.ok }
        : { kind: 'callback', phone: f.phone, note: f.about, callWhen: f.when },
    })
    sent.value = kind === 'lead' ? 'Sale gọi lại trong 15 phút giờ làm việc.' : `Tư vấn viên gọi lại ${f.when.toLowerCase()}.`
  } catch (e: unknown) {
    toast(errMsg(e))
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <SheetPanel :open="!!sheet" :title="title" @close="close">
    <template v-if="sheet?.kind === 'cart'">
      <div v-if="!cart.lines.value.length" class="empty">Giỏ hàng đang trống.<br><NuxtLink class="link" to="/san-pham" @click="close">Xem sản phẩm</NuxtLink></div>
      <template v-else>
        <div v-for="l in cart.lines.value" :key="l.id" class="citem">
          <img :src="l.image" alt="">
          <div><div style="font-weight:500;line-height:1.3">{{ l.name }}</div><small>Mã {{ l.code }} · SL {{ l.qty }}</small><button class="linkbtn" @click="cart.remove(l.id)">Bỏ</button></div>
          <b class="num">{{ money(l.price * l.qty) }}</b>
        </div>
        <div class="sum">
          <div><span>Tạm tính</span><b class="num">{{ money(cart.total.value) }}</b></div>
          <div v-if="cart.total.value >= INS_MIN"><small>Trả góp 0% từ</small><small class="num">{{ money(minMonthly(cart.total.value)) }}/tháng</small></div>
        </div>
      </template>
    </template>

    <div v-else-if="sent" class="done"><div class="okc"><Ico name="ok" /></div><b style="font-size:18px">Đã nhận yêu cầu</b><p class="hint">{{ sent }} Ngoài giờ: gọi {{ COMPANY.phone }}.</p></div>

    <template v-else-if="sheet?.kind === 'lead'">
      <p class="hint">
        <template v-if="sheet.product">{{ sheet.product.name }} · mã {{ sheet.product.code }}. Giá theo số lượng, giá nhà thầu, phí lắp.</template>
        <template v-else>Gửi mặt bằng hoặc ảnh căn bếp. Kiến trúc sư Techhomes chọn phụ kiện, gửi bố trí và báo giá trọn bộ.</template>
        Sale gọi lại trong 15 phút giờ làm việc.
      </p>
      <div class="f2">
        <div class="field"><label for="lName">Họ tên</label><input id="lName" v-model="f.name" autocomplete="name"></div>
        <div class="field"><label for="lPhone">Số điện thoại</label><input id="lPhone" v-model="f.phone" inputmode="tel" autocomplete="tel" :aria-invalid="phoneErr"><span v-if="phoneErr" class="err">Cần 10 chữ số, bắt đầu bằng 0.</span></div>
      </div>
      <div class="field"><label for="lWho">Quý khách là</label><select id="lWho" v-model="f.who"><option>Chủ nhà đang làm bếp</option><option>Nhà thầu / công ty thi công</option><option>Kiến trúc sư / thiết kế</option><option>Xưởng tủ bếp</option></select></div>
      <div class="field"><label for="lNote">Cần gì (không bắt buộc)</label><textarea id="lNote" v-model="f.note" placeholder="Vd. bếp chữ L 3m2, cần tay nâng, giá bát, bếp từ…" /></div>
      <p class="hint">Gửi mặt bằng, ảnh căn bếp qua Zalo <a :href="`https://zalo.me/${COMPANY.tel}`" target="_blank" rel="noopener">{{ COMPANY.phone }}</a> sau khi gửi yêu cầu.</p>
      <label class="chk"><input v-model="f.ok" type="checkbox"> <span>Tôi đồng ý cho Techhomes dùng số điện thoại này để tư vấn, báo giá.</span></label>
    </template>

    <template v-else-if="sheet?.kind === 'callback'">
      <p class="hint">Để lại số điện thoại, tư vấn viên gọi lại. Giờ làm việc: Thứ 2 – Thứ 7, 08:30 – 17:30.</p>
      <div class="field"><label for="cbPhone">Số điện thoại</label><input id="cbPhone" v-model="f.phone" inputmode="tel" autocomplete="tel" :aria-invalid="phoneErr"><span v-if="phoneErr" class="err">Cần 10 chữ số, bắt đầu bằng 0.</span></div>
      <div class="field"><label for="cbWhen">Gọi lúc</label><select id="cbWhen" v-model="f.when"><option>Càng sớm càng tốt</option><option>Trong hôm nay</option><option>Sáng mai</option><option>Chiều mai</option></select></div>
      <div class="field"><label for="cbAbout">Cần tư vấn về (không bắt buộc)</label><input id="cbAbout" v-model="f.about" placeholder="Vd. bếp từ, khóa vân tay, tủ bếp…"></div>
    </template>

    <template #foot>
      <NuxtLink v-if="sheet?.kind === 'cart' && cart.lines.value.length" class="btn red" to="/dat-hang" @click="close">Đặt hàng</NuxtLink>
      <button v-else-if="sheet && sheet.kind !== 'cart' && !sent" class="btn red" :disabled="busy" @click="send">{{ sheet.kind === 'lead' ? 'Gửi yêu cầu' : 'Gọi lại cho tôi' }}</button>
    </template>
  </SheetPanel>
</template>
