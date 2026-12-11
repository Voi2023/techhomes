<script setup lang="ts">
// Danh sách + bộ lọc (loại, thương hiệu, khoảng giá, sắp xếp). Mọi lựa chọn nằm trên URL để chia sẻ, quay lại được.
interface Facet { v: string; n: number }
interface ListResp { items: Product[]; total: number; facets: { types: Facet[]; brands: Facet[]; bands: { k: string; l: string }[] } }
const props = defineProps<{ category?: Category }>()
const route = useRoute()
const { open } = useUi()
const PER = 24
const str = (k: string): string | undefined => (typeof route.query[k] === 'string' ? (route.query[k] as string) : undefined)
const q = computed(() => str('q'))
const page = computed(() => Math.max(1, Number(str('page')) || 1))
const sort = computed(() => str('sort') ?? 'pop')
const apiQuery = computed(() => ({ c: props.category?.slug, q: q.value, t: str('t'), b: str('b'), band: str('band'), sort: sort.value, page: page.value, limit: PER }))
const { data, status } = await useFetch<ListResp>('/api/products', { query: apiQuery })

const title = computed(() => q.value ? `Kết quả cho "${q.value}"` : props.category?.name ?? (str('b') ? `Thương hiệu ${str('b')}` : 'Tất cả sản phẩm'))
const pages = computed(() => Math.ceil((data.value?.total ?? 0) / PER))
const hasFilter = computed(() => !!(str('t') || str('b') || str('band')))
const toggle = (k: 't' | 'b' | 'band', v: string) => ({ query: { ...route.query, [k]: str(k) === v ? undefined : v, page: undefined } })
const setSort = (e: Event) => navigateTo({ query: { ...route.query, sort: (e.target as HTMLSelectElement).value, page: undefined } })
const clear = () => navigateTo({ query: { q: q.value } })
useSeoMeta({ title, description: () => props.category ? `${props.category.name}: ${props.category.note}. Hàng chính hãng, giá rõ, lắp đặt tận nơi tại TP.HCM.` : undefined })
</script>

<template>
  <div class="wrap">
    <div class="crumb"><NuxtLink to="/">Trang chủ</NuxtLink><span>/</span><span>{{ title }}</span></div>
    <div class="chead"><div><h1>{{ title }}</h1><p><span class="num">{{ data?.total ?? 0 }}</span> sản phẩm</p></div></div>
    <div v-if="data" class="filters">
      <div v-if="data.facets.types.length > 1" class="frow"><span>Loại</span>
        <NuxtLink v-for="f in data.facets.types" :key="f.v" class="chip" :to="toggle('t', f.v)" :aria-pressed="str('t') === f.v" replace>{{ f.v }}<small>{{ f.n }}</small></NuxtLink></div>
      <div v-if="data.facets.brands.length > 1" class="frow"><span>Thương hiệu</span>
        <NuxtLink v-for="f in data.facets.brands" :key="f.v" class="chip" :to="toggle('b', f.v)" :aria-pressed="str('b') === f.v" replace>{{ f.v }}<small>{{ f.n }}</small></NuxtLink></div>
      <div class="frow">
        <template v-if="data.facets.bands.length"><span>Khoảng giá</span>
          <NuxtLink v-for="b in data.facets.bands" :key="b.k" class="chip" :to="toggle('band', b.k)" :aria-pressed="str('band') === b.k" replace>{{ b.l }}</NuxtLink></template>
        <label class="sort">Sắp xếp <select :value="sort" @change="setSort"><option value="pop">Phổ biến</option><option value="asc">Giá thấp → cao</option><option value="desc">Giá cao → thấp</option><option value="new">Mới về</option></select></label>
      </div>
    </div>
    <div class="grid" :style="{ opacity: status === 'pending' ? 0.6 : 1 }">
      <ProductCard v-for="p in data?.items" :key="p.id" :p="p" />
      <div v-if="data && !data.items.length" class="empty" style="grid-column:1/-1">
        Không có sản phẩm khớp. <button v-if="hasFilter" class="link" @click="clear">Bỏ lọc</button><template v-if="hasFilter"> hoặc </template><button class="link" @click="open({ kind: 'lead' })">nhờ Techhomes tìm giúp</button>
      </div>
    </div>
    <nav v-if="pages > 1" class="tabs" aria-label="Trang" style="justify-content:center;margin-top:24px">
      <NuxtLink v-for="n in pages" :key="n" class="tab" :aria-selected="n === page" :to="{ query: { ...route.query, page: n > 1 ? n : undefined } }">{{ n }}</NuxtLink>
    </nav>
    <div style="height:40px" />
  </div>
</template>
