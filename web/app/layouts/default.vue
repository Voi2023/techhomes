<script setup lang="ts">
// CSS nạp dạng chuỗi qua useHead: rời layout là gỡ, không lẫn với CSS quản trị (trùng tên class).
import webCss from '~/assets/css/web.css?inline'

useHead({ style: [{ key: 'web-css', innerHTML: webCss }] })
const route = useRoute()
const { data: cat } = await useCatalog()
const cart = useCart()
const { open, toastMsg } = useUi()
const mm = ref(false)
const active = computed(() => {
  if (route.path === '/') return 'home'
  if (route.path.startsWith('/danh-muc/')) return String(route.params.slug)
  if (route.path === '/san-pham') return 'tat-ca'
  if (route.path.startsWith('/du-an')) return 'du-an'
  if (route.path === '/trang/cua-hang') return 'cua-hang'
  return ''
})
watch(() => route.fullPath, () => { mm.value = false })
const onDoc = (e: MouseEvent): void => { if (!(e.target as Element).closest('#mm,#mmBtn')) mm.value = false }
onMounted(() => document.addEventListener('click', onDoc))
onBeforeUnmount(() => document.removeEventListener('click', onDoc))
</script>

<template>
  <div>
    <a class="skip" href="#view">Bỏ qua đến nội dung</a>
    <header class="top"><div class="wrap">
      <div class="hrow">
        <NuxtLink class="logo" to="/" aria-label="Techhomes, về trang chủ"><img src="/logo.svg" alt="Techhomes"></NuxtLink>
        <SearchBox />
        <div class="hact">
          <NuxtLink class="hbtn" to="/tai-khoan" title="Tài khoản"><Ico name="user" /><span class="t"><small>Nhà thầu, đại lý</small><b>Đăng nhập</b></span></NuxtLink>
          <NuxtLink class="hbtn" to="/don-hang" title="Tra cứu đơn hàng"><Ico name="order" /><span class="t"><small>Theo dõi</small><b>Đơn hàng</b></span></NuxtLink>
          <a class="hbtn" :href="`tel:${COMPANY.tel}`"><Ico name="phone" /><span class="t"><small>Gọi mua hàng</small><b class="num">{{ COMPANY.phone }}</b></span></a>
          <button class="hbtn" aria-label="Giỏ hàng" @click="open({ kind: 'cart' })"><Ico name="bag" /><span class="cartn num">{{ cart.count.value }}</span></button>
        </div>
      </div>
      <nav class="cats" aria-label="Danh mục">
        <NuxtLink to="/" :class="{ on: active === 'home' }">Trang chủ</NuxtLink>
        <NuxtLink v-for="c in cat.categories" :key="c.slug" :to="`/danh-muc/${c.slug}`" :class="{ on: active === c.slug }">{{ c.name }}</NuxtLink>
        <NuxtLink to="/san-pham" :class="{ on: active === 'tat-ca' }">Tất cả</NuxtLink>
        <button id="mmBtn" class="mm-btn" :aria-expanded="mm" aria-controls="mm" @click="mm = !mm">Ngành hàng &amp; thương hiệu</button>
        <NuxtLink to="/du-an" :class="{ on: active === 'du-an' }">Dự án</NuxtLink>
        <NuxtLink to="/trang/cua-hang" :class="{ on: active === 'cua-hang' }">Showroom</NuxtLink>
      </nav>
      <div v-show="mm" id="mm" class="mm">
        <div v-for="c in cat.categories" :key="c.slug">
          <NuxtLink class="mm-h" :to="`/danh-muc/${c.slug}`">{{ c.name }}</NuxtLink>
          <NuxtLink v-for="t in c.types" :key="t" :to="{ path: `/danh-muc/${c.slug}`, query: { t } }">{{ t }}</NuxtLink>
        </div>
        <div><span class="mm-h">Thương hiệu</span><NuxtLink v-for="b in cat.brands" :key="b" :to="{ path: '/san-pham', query: { b } }">{{ b }}</NuxtLink></div>
      </div>
    </div></header>

    <main id="view"><slot /></main>

    <footer><div class="wrap">
      <div class="frow2">
        <div><img src="/logo.svg" alt="Techhomes" style="width:170px">
          <p class="seller">{{ COMPANY.legal }} · MST {{ COMPANY.taxCode }}<br>Giấy CNĐKDN <mark>số, ngày cấp, nơi cấp</mark><br>{{ SHOWROOMS[0].addr }}</p></div>
        <div><h3>Mua hàng</h3><ul>
          <li><NuxtLink to="/san-pham">Tất cả sản phẩm</NuxtLink></li><li><NuxtLink to="/trang/huong-dan">Hướng dẫn mua hàng</NuxtLink></li>
          <li><NuxtLink to="/chinh-sach/thanh-toan">Thanh toán</NuxtLink></li><li><NuxtLink to="/don-hang">Đơn hàng của tôi</NuxtLink></li><li><NuxtLink to="/khieu-nai">Gửi khiếu nại</NuxtLink></li></ul></div>
        <div><h3>Chính sách</h3><ul><li v-for="k in POL_ORDER" :key="k"><NuxtLink :to="`/chinh-sach/${k}`">{{ polName(k) }}</NuxtLink></li></ul></div>
        <div><h3>Techhomes</h3><ul>
          <li><NuxtLink to="/trang/gioi-thieu">Giới thiệu</NuxtLink></li><li><NuxtLink to="/trang/cam-ket">Cam kết chất lượng</NuxtLink></li>
          <li><NuxtLink to="/du-an">Dự án</NuxtLink></li><li><NuxtLink to="/trang/cua-hang">Showroom</NuxtLink></li><li><NuxtLink to="/trang/tuyen-dung">Tuyển dụng</NuxtLink></li></ul></div>
      </div>
      <div class="legal"><span class="num">Hotline {{ COMPANY.phone }} · {{ COMPANY.phone2 }}</span><span>© {{ COMPANY.legal }}</span></div>
    </div></footer>

    <div class="dock">
      <button class="main" @click="open({ kind: 'lead' })"><Ico name="chat" /><span>Nhận báo giá</span></button>
      <button @click="open({ kind: 'callback' })"><Ico name="phone" /><span>Gọi lại cho tôi</span></button>
      <a :href="`https://zalo.me/${COMPANY.tel}`" target="_blank" rel="noopener"><Ico name="chat" /><span>Zalo</span></a>
      <a :href="`tel:${COMPANY.tel}`"><Ico name="phone" /><span>Gọi</span></a>
    </div>
    <SheetHost />
    <div class="toast" :class="{ on: !!toastMsg }" role="status" aria-live="polite">{{ toastMsg }}</div>
  </div>
</template>
