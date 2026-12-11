<script setup lang="ts">
const route = useRoute()
const { data } = await useFetch<{ product: Product; related: Product[] }>(() => `/api/products/${route.params.slug}`)
if (!data.value) throw createError({ statusCode: 404, statusMessage: 'Không tìm thấy sản phẩm', fatal: true })
const p = computed(() => data.value!.product)
const { data: cat } = await useCatalog()
const category = computed(() => cat.value.categories.find(c => c.slug === p.value.category))
const cart = useCart()
const { open, toast } = useUi()
const site = useRuntimeConfig().public.siteUrl

const off = computed(() => discountPct(p.value))
const fee = computed(() => installFee(p.value))
const frame = ref(0)                                   // ảnh đang xem; ô cuối = bản vẽ kích thước
const qty = ref(1)
const q = (): number => Math.max(1, Math.min(99, Math.trunc(qty.value) || 1))
watch(() => route.params.slug, () => { frame.value = 0; qty.value = 1 })

const add = (): void => { cart.add(p.value, q()); toast('Đã thêm vào giỏ hàng') }
const buy = (): void => { cart.add(p.value, q()); navigateTo('/dat-hang') }
const copy = (): void => { navigator.clipboard?.writeText(p.value.code).then(() => toast('Đã chép mã ' + p.value.code), () => toast('Mã hàng: ' + p.value.code)) }

useSeoMeta({
  title: () => p.value.name,
  description: () => `${p.value.name} · ${p.value.brand} chính hãng, mã ${p.value.code}. Giá ${money(p.value.price)}, giao TP.HCM 1–2 ngày${fee.value ? ', nhận lắp đặt tận nơi' : ''}.`,
  ogImage: () => site + p.value.images[0],
})
useHead({
  script: [{ type: 'application/ld+json', innerHTML: () => JSON.stringify({
    '@context': 'https://schema.org', '@type': 'Product', name: p.value.name, sku: p.value.code, mpn: p.value.code,
    brand: { '@type': 'Brand', name: p.value.brand }, image: p.value.images.map(i => site + i),
    offers: { '@type': 'Offer', priceCurrency: 'VND', price: p.value.price, availability: 'https://schema.org/InStock', url: `${site}/san-pham/${p.value.slug}` },
  }).replace(/</g, '\\u003c') }],
})
</script>

<template>
  <div class="wrap">
    <div class="crumb"><NuxtLink to="/">Trang chủ</NuxtLink><span>/</span><NuxtLink :to="`/danh-muc/${p.category}`">{{ category?.name }}</NuxtLink><span>/</span><span>{{ p.type }}</span></div>
    <section class="pd">
      <div class="gal">
        <div class="thumbs">
          <button v-for="(img, i) in p.images" :key="img" :aria-current="frame === i" :aria-label="`Ảnh ${i + 1}`" @click="frame = i"><img :src="img" alt=""></button>
          <button :aria-current="frame === p.images.length" aria-label="Bản vẽ kích thước" @click="frame = p.images.length"><span class="ph4">Bản vẽ<br>kích thước</span></button>
        </div>
        <div class="mainimg">
          <img v-if="frame < p.images.length" :src="p.images[frame]" :alt="p.name">
          <div v-else class="ph4">Bản vẽ kích thước · lấy từ catalog hãng<br>hình chiếu nét mảnh + W · H · D (mm)</div>
        </div>
      </div>
      <div class="buy">
        <div class="br">{{ p.brand }}</div><h1>{{ p.name }}</h1>
        <div class="code">Mã hàng <b class="num">{{ p.code }}</b><template v-if="p.model"> · Model {{ p.model }}</template><button @click="copy">Chép mã</button></div>
        <div class="price"><b class="num">{{ money(p.price) }}</b><template v-if="p.oldPrice"><s class="num">{{ money(p.oldPrice) }}</s><span class="off">−{{ off }}%</span></template></div>
        <div class="vat">Giá đã gồm VAT · <NuxtLink to="/tai-khoan">nhà thầu, đại lý đăng ký để nhận giá nhóm</NuxtLink></div>
        <div v-if="fee" class="vat"><Ico name="tool" /> Nhận lắp đặt tận nơi · phí {{ money(fee) }} · chọn ngày khi đặt hàng</div>
        <div class="insline">
          <div v-if="p.price >= INS_MIN"><b>Trả góp 0% từ <span class="num">{{ money(minMonthly(p.price)) }}</span>/tháng</b><small>Qua thẻ tín dụng, 12 tháng · hỏi tư vấn viên khi đặt</small></div>
          <div v-else><b>Trả góp áp dụng cho đơn từ {{ money(INS_MIN) }}</b><small>Thêm sản phẩm khác vào giỏ để trả góp cả đơn</small></div>
        </div>
        <div class="acts">
          <div class="qty"><button aria-label="Bớt" @click="qty = Math.max(1, q() - 1)">−</button><input v-model.number="qty" name="qty" inputmode="numeric" aria-label="Số lượng"><button aria-label="Thêm" @click="qty = Math.min(99, q() + 1)">+</button></div>
          <button class="btn ghost" @click="add">Thêm vào giỏ</button><button class="btn red" @click="buy">Mua ngay</button>
        </div>
        <div class="pd-lead">Mua số lượng, nhà thầu? <button class="link" @click="open({ kind: 'lead', product: { name: p.name, code: p.code } })">Nhận báo giá riêng</button></div>
        <div class="assure">
          <div><Ico name="shield" /><span>Hàng chính hãng {{ p.brand }} · <NuxtLink to="/chinh-sach/bao-hanh">bảo hành theo hãng</NuxtLink></span></div>
          <div><Ico name="truck" /><span>Giao TP.HCM 1–2 ngày · <NuxtLink to="/chinh-sach/kiem-hang">kiểm hàng rồi mới trả</NuxtLink></span></div>
          <div><Ico name="back" /><span><NuxtLink to="/chinh-sach/doi-tra">Đổi mới trong 72 giờ</NuxtLink> khi lỗi kỹ thuật</span></div>
        </div>
      </div>
    </section>
    <section class="specs"><h2>Thông số</h2><table><tbody>
      <tr><td>Thương hiệu</td><td>{{ p.brand }}</td></tr><tr><td>Mã hàng</td><td>{{ p.code }}</td></tr>
      <tr v-for="[k, v] in p.specs" :key="k"><td>{{ k }}</td><td>{{ v }}</td></tr>
      <tr><td>Bảo hành</td><td><mark>thời hạn theo hãng</mark></td></tr>
    </tbody></table></section>
    <section v-if="data!.related.length" class="blk">
      <div class="blk-h"><h2>Xem thêm</h2><NuxtLink class="link" :to="`/danh-muc/${p.category}`">Xem {{ category?.name.toLowerCase() }}</NuxtLink></div>
      <div class="grid"><ProductCard v-for="r in data!.related" :key="r.id" :p="r" /></div>
    </section>
  </div>
</template>
