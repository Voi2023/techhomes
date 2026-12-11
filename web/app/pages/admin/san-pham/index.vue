<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
interface Row { id: number; slug: string; code: string; name: string; brand: string; category: string; type: string; price: number; oldPrice: number | null; visible: boolean; image: string | null }
interface Opts { categories: { slug: string; name: string }[]; types: { category: string; type: string }[]; brands: string[] }

const route = useRoute()
const router = useRouter()
const can = useCan()
const qv = (k: string): string => (typeof route.query[k] === 'string' ? route.query[k] as string : '')
/** Bộ lọc nằm trên URL: quay lại từ form sửa vẫn giữ trang và bộ lọc. */
const setQ = (k: string, v: string | number): void => {
  router.replace({ query: { ...route.query, [k]: v || undefined, ...(k === 'page' ? {} : { page: undefined }) } })
}

const { data: opts } = await useAsyncData('admin-product-opts', () => adminFetch<Opts>('/api/admin/products/options'))
const { data, refresh, error } = await useAsyncData('admin-products',
  () => adminFetch<{ items: Row[]; total: number; pageSize: number }>('/api/admin/products', { query: route.query }),
  { watch: [() => route.query] })

const types = computed(() => [...new Set((opts.value?.types ?? []).filter(t => !qv('c') || t.category === qv('c')).map(t => t.type))])
const catName = (slug: string): string => opts.value?.categories.find(c => c.slug === slug)?.name ?? slug
const page = computed(() => Number(qv('page')) || 1)
const pages = computed(() => Math.max(1, Math.ceil((data.value?.total ?? 0) / (data.value?.pageSize ?? 30))))

const busy = ref(0)
async function toggle(p: Row): Promise<void> {
  busy.value = p.id
  try {
    await adminFetch(`/api/admin/products/${p.id}`, { method: 'PATCH', body: { visible: !p.visible } })
    adminToast(p.visible ? `Đã ẩn ${p.code} khỏi website` : `Đã hiện ${p.code} trên website`)
    await refresh()
  } catch (e) { adminToast(errMsg(e)) } finally { busy.value = 0 }
}
</script>

<template>
  <AdminTop title="Sản phẩm">
    <NuxtLink v-if="can('products.write')" class="btn btn-outline btn-sm" to="/admin/san-pham/nhap"><i class="ti ti-file-spreadsheet" /> Nhập / xuất Excel</NuxtLink>
    <NuxtLink v-if="can('products.write')" class="btn btn-primary btn-sm" to="/admin/san-pham/moi"><i class="ti ti-plus" /> Thêm sản phẩm</NuxtLink>
  </AdminTop>
  <main class="app-content">
    <div class="toolbar">
      <input type="search" :value="qv('q')" placeholder="Tìm tên, mã hàng (538.01.111 hoặc 53801111)…" aria-label="Tìm sản phẩm" @change="setQ('q', ($event.target as HTMLInputElement).value.trim())">
      <select :value="qv('c')" aria-label="Danh mục" @change="router.replace({ query: { ...route.query, c: ($event.target as HTMLSelectElement).value || undefined, t: undefined, page: undefined } })">
        <option value="">Mọi danh mục</option>
        <option v-for="c in opts?.categories" :key="c.slug" :value="c.slug">{{ c.name }}</option>
      </select>
      <select :value="qv('t')" aria-label="Loại hàng" @change="setQ('t', ($event.target as HTMLSelectElement).value)">
        <option value="">Mọi loại</option>
        <option v-for="t in types" :key="t" :value="t">{{ t }}</option>
      </select>
      <select :value="qv('b')" aria-label="Thương hiệu" @change="setQ('b', ($event.target as HTMLSelectElement).value)">
        <option value="">Mọi thương hiệu</option>
        <option v-for="b in opts?.brands" :key="b" :value="b">{{ b }}</option>
      </select>
      <select :value="qv('vis')" aria-label="Hiện trên web" @change="setQ('vis', ($event.target as HTMLSelectElement).value)">
        <option value="">Đang hiện và đang ẩn</option>
        <option value="1">Đang hiện trên web</option>
        <option value="0">Đang ẩn</option>
      </select>
    </div>

    <p v-if="error" class="sub-err" role="alert">{{ errMsg(error) }}</p>
    <div class="panel" style="padding:6px 8px">
      <div class="table-scroll"><table class="data wide">
        <thead><tr><th>Sản phẩm</th><th>Thương hiệu · loại</th><th class="right">Giá bán</th><th class="right">Giá cũ</th><th>Trên web</th></tr></thead>
        <tbody>
          <tr v-for="p in data?.items" :key="p.id" class="row-link" @click="navigateTo(`/admin/san-pham/${p.id}`)">
            <td><div class="row-flex" style="flex-wrap:nowrap">
              <img v-if="p.image" class="th-img" :src="p.image" alt=""><span v-else class="th-img" />
              <span><NuxtLink :to="`/admin/san-pham/${p.id}`" @click.stop><b>{{ p.name }}</b></NuxtLink><span class="sub-muted"><span class="mono">{{ p.code }}</span> · {{ catName(p.category) }}</span></span>
            </div></td>
            <td>{{ p.brand }}<span class="sub-muted">{{ p.type }}</span></td>
            <td class="right"><b>{{ money(p.price) }}</b></td>
            <td class="right"><s v-if="p.oldPrice" class="muted">{{ money(p.oldPrice) }}</s></td>
            <td @click.stop>
              <button class="badge" :class="p.visible ? 'green' : 'gray'" style="border:0;cursor:pointer" :disabled="!can('products.write') || busy === p.id"
                :title="p.visible ? 'Bấm để ẩn khỏi website' : 'Bấm để hiện trên website'" @click="toggle(p)">
                <i class="ti" :class="p.visible ? 'ti-eye' : 'ti-eye-off'" /> {{ p.visible ? 'Đang hiện' : 'Đang ẩn' }}
              </button>
            </td>
          </tr>
          <tr v-if="data && !data.items.length"><td colspan="5" class="empty-state">Không có sản phẩm khớp bộ lọc</td></tr>
        </tbody>
      </table></div>
    </div>
    <div v-if="data" class="row-flex" style="justify-content:space-between;margin-top:10px">
      <span class="muted">{{ data.total.toLocaleString('vi-VN') }} sản phẩm · trang {{ page }}/{{ pages }}</span>
      <span class="row-flex">
        <button class="btn btn-outline btn-sm" :disabled="page <= 1" @click="setQ('page', page - 1 > 1 ? page - 1 : '')"><i class="ti ti-chevron-left" /> Trước</button>
        <button class="btn btn-outline btn-sm" :disabled="page >= pages" @click="setQ('page', page + 1)">Sau <i class="ti ti-chevron-right" /></button>
      </span>
    </div>
  </main>
</template>
