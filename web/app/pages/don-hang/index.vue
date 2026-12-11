<script setup lang="ts">
useSeoMeta({ title: 'Tra cứu đơn hàng', robots: 'noindex' })
const { list } = useMyOrders()
const id = ref('')
const phone = ref('')
const err = ref('')
const busy = ref(false)
async function lookup(): Promise<void> {
  const i = id.value.trim().toUpperCase()
  const ph = cleanPhone(phone.value)
  if (!i || !ph) { err.value = 'Nhập cả mã đơn và số điện thoại.'; return }
  busy.value = true
  try {
    await $fetch(`/api/orders/${encodeURIComponent(i)}`, { query: { phone: ph } })
    await navigateTo({ path: `/don-hang/${i}`, query: { sdt: ph } })
  } catch (e: unknown) {
    err.value = `${errMsg(e)} Kiểm tra tin nhắn xác nhận đơn, hoặc gọi ${COMPANY.phone}.`
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="wrap">
    <div class="crumb"><NuxtLink to="/">Trang chủ</NuxtLink><span>/</span><span>Đơn hàng</span></div>
    <div class="chead"><div><h1>Tra cứu đơn hàng</h1><p>Nhập mã đơn và số điện thoại đặt hàng. Không cần tạo tài khoản.</p></div></div>
    <form class="lookup" novalidate @submit.prevent="lookup">
      <div class="field"><label for="lkId">Mã đơn</label><input id="lkId" v-model="id" placeholder="Vd. TH261211-1234" autocomplete="off"></div>
      <div class="field"><label for="lkPhone">Số điện thoại</label><input id="lkPhone" v-model="phone" inputmode="tel" autocomplete="tel"></div>
      <button class="btn" :disabled="busy">Tra cứu</button><p v-if="err" class="err" role="alert">{{ err }}</p>
    </form>
    <h2 style="font-size:22px;margin:28px 0 12px">Đơn đã đặt trên máy này</h2>
    <div style="display:grid;gap:12px;padding-bottom:56px">
      <ClientOnly>
        <NuxtLink v-for="o in list" :key="o.id" class="shop" :to="{ path: `/don-hang/${o.id}`, query: { sdt: o.phone } }" style="text-decoration:none">
          <div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap"><b class="num">{{ o.id }}</b><span class="num">{{ money(o.total) }}</span></div>
          <p>{{ dmy(o.at) }} · xem trạng thái</p>
        </NuxtLink>
        <div v-if="!list.length" class="empty">Chưa có đơn nào. <NuxtLink class="link" to="/san-pham">Xem sản phẩm</NuxtLink></div>
      </ClientOnly>
    </div>
  </div>
</template>
