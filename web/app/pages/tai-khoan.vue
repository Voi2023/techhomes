<script setup lang="ts">
// Khách lẻ mua không cần tài khoản. Nhà thầu, đại lý đăng ký → /api/leads, Techhomes duyệt rồi mở giá nhóm.
// ponytail: chưa có đăng nhập OTP (chờ chọn nhà cung cấp SMS); đăng ký chỉ tạo lead, chưa tạo tài khoản.
useSeoMeta({ title: 'Tài khoản', description: 'Đăng ký tài khoản nhà thầu, đại lý Techhomes để thấy giá nhóm.' })
const { toast } = useUi()
const f = ref({ name: '', phone: '', co: '', mst: '', want: 'Nhà thầu', ok: false })
const err = ref({ name: false, phone: false, co: false, mst: false })
const busy = ref(false)
const sent = ref(false)
const nameEl = ref<HTMLInputElement>()
const phoneEl = ref<HTMLInputElement>()
const coEl = ref<HTMLInputElement>()
const mstEl = ref<HTMLInputElement>()
const okEl = ref<HTMLInputElement>()

async function submit(): Promise<void> {
  const v = f.value
  const name = v.name.trim(), co = v.co.trim(), mst = v.mst.trim().replace(/[\s-]/g, '')
  err.value = { name: name.length < 2, phone: !PHONE_RE.test(cleanPhone(v.phone)), co: co.length < 3, mst: !!mst && !TAX_RE.test(mst) }
  const bad = [[err.value.name, nameEl], [err.value.phone, phoneEl], [err.value.co, coEl], [err.value.mst, mstEl], [!v.ok, okEl]] as const
  if (!v.ok) toast('Cần đồng ý để Techhomes duyệt tài khoản')
  const firstBad = bad.find(([b]) => b)
  if (firstBad) return firstBad[1].value?.focus()
  busy.value = true
  try {
    await $fetch('/api/leads', {
      method: 'POST',
      body: { kind: 'register', name, phone: v.phone, who: 'Đăng ký ' + v.want + (co ? ' · ' + co : '') + (mst ? ' · MST ' + mst : ''), note: 'Đăng ký tài khoản nhà thầu/đại lý', consent: true },
    })
    sent.value = true
  } catch (e: unknown) {
    toast(errMsg(e))
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="wrap">
    <div class="crumb"><NuxtLink to="/">Trang chủ</NuxtLink><span>/</span><span>Tài khoản</span></div>
    <div class="chead"><div><h1>Tài khoản</h1><p>Khách lẻ mua hàng không cần tài khoản. Tra đơn ở <NuxtLink class="link" to="/don-hang">Tra cứu đơn hàng</NuxtLink>.</p></div></div>
    <div class="acc">
      <div v-if="sent" class="acc-box"><div class="done"><div class="okc"><Ico name="ok" /></div><b style="font-size:18px">Đã nhận đăng ký</b>
        <p class="hint">Techhomes duyệt trong giờ làm việc và gọi lại số {{ f.phone }}. Trong lúc chờ, giá hiện là giá bán chung.</p></div></div>
      <form v-else class="acc-box" novalidate @submit.prevent="submit">
        <h2>Đăng ký nhà thầu / đại lý</h2>
        <p class="hint">Dành cho nhà thầu, kiến trúc sư, xưởng tủ bếp, cửa hàng mua về bán lại. Techhomes duyệt trong giờ làm việc; được duyệt thì mọi trang hiện giá của nhóm.</p>
        <div class="f2">
          <div class="field"><label for="rName">Họ tên</label><input id="rName" ref="nameEl" v-model="f.name" autocomplete="name" maxlength="100" :aria-invalid="err.name"><span class="err" :hidden="!err.name">Nhập họ tên.</span></div>
          <div class="field"><label for="rPhone">Số điện thoại</label><input id="rPhone" ref="phoneEl" v-model="f.phone" inputmode="tel" autocomplete="tel" :aria-invalid="err.phone"><span class="err" :hidden="!err.phone">Cần 10 chữ số, bắt đầu bằng 0.</span></div>
        </div>
        <div class="field"><label for="rCo">Công ty / cửa hàng</label><input id="rCo" ref="coEl" v-model="f.co" autocomplete="organization" maxlength="60" :aria-invalid="err.co"><span class="err" :hidden="!err.co">Nhập tên công ty hoặc cửa hàng.</span></div>
        <div class="f2">
          <div class="field"><label for="rMst">Mã số thuế (nếu có)</label><input id="rMst" ref="mstEl" v-model="f.mst" inputmode="numeric" maxlength="16" :aria-invalid="err.mst"><span class="err" :hidden="!err.mst">Mã số thuế gồm 10 hoặc 13 chữ số.</span></div>
          <div class="field"><label for="rWant">Quý khách là</label><select id="rWant" v-model="f.want"><option value="Nhà thầu">Nhà thầu, kiến trúc sư, xưởng tủ bếp</option><option value="Đại lý">Đại lý, cửa hàng bán lại</option></select></div>
        </div>
        <label class="chk"><input ref="okEl" v-model="f.ok" type="checkbox"> <span>Tôi đồng ý cho Techhomes xử lý thông tin trên để duyệt tài khoản và báo giá, theo <NuxtLink to="/chinh-sach/bao-mat" target="_blank">Chính sách bảo vệ dữ liệu cá nhân</NuxtLink>.</span></label>
        <button class="btn red" :disabled="busy">Gửi đăng ký</button>
      </form>
      <div class="acc-box"><h2>Đăng nhập</h2><p class="hint">Đăng nhập bằng OTP sẽ mở khi chọn nhà cung cấp SMS.</p></div>
    </div>
    <div style="height:56px" />
  </div>
</template>
