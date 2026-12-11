<script setup lang="ts">
useSeoMeta({
  description: 'Nhà phân phối ủy quyền Häfele, Blum, Bosch. Giá rõ trên web, xem tận tay tại 2 showroom TP.HCM, lắp đặt tận nơi, trả góp 0%.',
})
const { data: cat } = await useCatalog()
const { open } = useUi()
const tab = ref<'all' | 'Häfele' | 'Blum' | 'ins'>('all')
const query = computed(() => ({ limit: 8, ...(tab.value === 'ins' ? { ins: '1' } : tab.value === 'all' ? {} : { b: tab.value }) }))
const { data: list } = await useFetch('/api/products', { query, default: () => ({ items: [] as Product[], total: 0 }) })
const TABS = [['all', 'Tất cả'], ['Häfele', 'Häfele'], ['Blum', 'Blum'], ['ins', 'Trả góp 0%']] as const
const PROMISE = [
  ['kiem-hang', 'Kiểm hàng rồi mới trả', 'Mở hộp, đối chiếu đơn khi nhận trong TP.HCM.'],
  ['doi-tra', 'Đổi mới trong 72 giờ', 'Khi lỗi kỹ thuật được hãng xác nhận.'],
  ['bao-hanh', 'Bảo hành theo hãng', 'Sửa từ 3 lần chưa xong thì đổi mới.'],
  ['thanh-toan', 'Trả góp 0%', 'Qua thẻ tín dụng.'],
] as const
</script>

<template>
  <div class="wrap">
    <section class="hero">
      <div><h1>Phụ kiện và thiết bị nội thất chính hãng</h1>
        <p>Nhà phân phối ủy quyền Häfele, Blum, Bosch và các thương hiệu châu Âu. Xem tận tay tại 2 showroom, trả góp 0% qua thẻ tín dụng.</p>
        <div class="ctas"><NuxtLink class="btn" to="/san-pham">Xem sản phẩm</NuxtLink><NuxtLink class="btn ghost" to="/trang/cua-hang">Ghé showroom</NuxtLink></div></div>
      <figure><img src="/img/web/hero.jpg" alt="Bếp và đảo bếp tông trắng do Techhomes thi công" fetchpriority="high"><figcaption>Bếp căn hộ Đảo Kim Cương · Techhomes thiết kế, thi công</figcaption></figure>
    </section>
    <div class="auth"><span>Ủy quyền phân phối</span><b v-for="b in ['Häfele', 'Blum', 'Bosch', 'Malloca', 'Cleansui', 'Duravit', 'Smeg', 'Thermomix']" :key="b">{{ b }}</b></div>

    <section class="blk"><div class="leadblk">
      <div><h2>Đang làm bếp? Gửi mặt bằng, nhận bố trí và báo giá trọn bộ</h2>
        <p>Miễn phí, không cần biết tên mã hàng. Kiến trúc sư Techhomes chọn phụ kiện theo kích thước tủ.</p>
        <ul><li>Bố trí phụ kiện theo từng khoang tủ</li><li>Báo giá trọn bộ, có giá nhà thầu</li><li>Lắp đặt bởi thợ Techhomes</li></ul></div>
      <div class="go"><button class="btn red" @click="open({ kind: 'lead' })">Gửi mặt bằng, nhận báo giá</button><a class="link" :href="`tel:${COMPANY.tel}`">Hoặc gọi {{ COMPANY.phone }}</a></div>
    </div></section>

    <section class="blk" style="padding-top:0">
      <div class="blk-h"><div><h2>Chọn theo không gian</h2><p>Bắt đầu từ căn phòng bạn đang làm, không phải từ tên loại hàng.</p></div></div>
      <div class="spaces">
        <NuxtLink v-for="c in cat.categories" :key="c.slug" class="space" :class="{ fit: c.imageFit }" :to="`/danh-muc/${c.slug}`">
          <img :src="c.image" alt="" loading="lazy"><div><b>{{ c.name }}</b><small>{{ c.note }}</small></div>
        </NuxtLink>
      </div>
    </section>

    <section class="blk" style="padding-top:0">
      <div class="blk-h"><div><h2>Đang được hỏi nhiều</h2></div><NuxtLink class="link" to="/san-pham">Xem tất cả</NuxtLink></div>
      <div class="tabs" role="tablist">
        <button v-for="[k, t] in TABS" :key="k" class="tab" role="tab" :aria-selected="tab === k" @click="tab = k">{{ t }}</button>
      </div>
      <div class="grid"><ProductCard v-for="p in list.items" :key="p.id" :p="p" /></div>
    </section>

    <section id="du-an" class="blk" style="padding-top:8px">
      <div class="story"><img src="/img/web/ringer.jpg" alt="Thi công nhà hàng Ringer Hut 3" loading="lazy"><div>
        <h3>Ringer Hut 3, AEON Mall Tân Phú</h3><p>Thiết kế và thi công trọn gói nhà hàng Nhật Bản cho Acecook Việt Nam: từ bản vẽ 3D, hệ thống MEP, gas, PCCC đến nội thất.</p>
        <div class="facts"><div><b class="num">162,7 m²</b><span>diện tích</span></div><div><b class="num">86</b><span>chỗ ngồi</span></div><div><b class="num">2020</b><span>khai trương</span></div></div>
        <NuxtLink class="link" to="/trang/du-an-1">Đọc dự án</NuxtLink> &nbsp; <NuxtLink class="link" to="/du-an">Tất cả dự án</NuxtLink></div></div>
      <div class="projects" style="margin-top:28px">
        <NuxtLink v-for="pj in PROJECTS.slice(1)" :key="pj.slug" class="proj" :to="`/trang/${pj.slug}`"><img :src="pj.img" alt="" loading="lazy"><b>{{ pj.name }}</b><span>{{ pj.sub }}</span></NuxtLink>
        <NuxtLink class="proj" to="/du-an"><img src="/img/web/bep.jpg" alt="" loading="lazy"><b>Xem tất cả dự án</b><span>Nhà hàng, căn hộ, bếp gia đình</span></NuxtLink>
      </div>
    </section>

    <section id="showroom" class="blk" style="padding-top:8px">
      <div class="blk-h"><div><h2>Xem tận tay trước khi mua</h2><p>Gọi trước để được tư vấn viên đúng nhóm sản phẩm.</p></div><NuxtLink class="link" to="/trang/cua-hang">Giờ mở cửa, chỉ đường</NuxtLink></div>
      <div class="shops">
        <div v-for="s in SHOWROOMS" :key="s.name" class="shop"><h3>{{ s.name }}</h3><p>{{ s.addr }}</p>
          <p><a class="link" target="_blank" rel="noopener" :href="`https://maps.google.com/?q=${encodeURIComponent(s.addr)}`">Chỉ đường ↗</a></p><p>{{ s.open }}</p></div>
      </div>
      <div class="promise"><div v-for="[k, b, t] in PROMISE" :key="k"><b><NuxtLink :to="`/chinh-sach/${k}`" style="text-decoration:none">{{ b }}</NuxtLink></b><span>{{ t }}</span></div></div>
    </section>
  </div>
</template>
