<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
type AdminProduct = Product & { visible: boolean }
interface Opts { categories: { slug: string; name: string }[]; types: { category: string; type: string }[]; brands: string[] }

const route = useRoute()
const can = useCan()
const id = String(route.params.id)
const isNew = id === 'moi'

const { data: opts } = await useAsyncData('admin-product-opts', () => adminFetch<Opts>('/api/admin/products/options'))
const { data: cur, error, refresh } = await useAsyncData(`admin-product-${id}`,
  () => (isNew ? Promise.resolve(null) : adminFetch<AdminProduct>(`/api/admin/products/${id}`)))

/** "Bếp từ Häfele HC-I773D" → "bep-tu-hafele-hc-i773d" */
const slugify = (s: string): string => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 120)

const blank = () => ({ name: '', slug: '', code: '', brand: '', category: opts.value?.categories[0]?.slug ?? '', type: '', model: '',
  price: '', oldPrice: '', isNew: false, visible: true, specs: [] as { k: string; v: string; key: number }[] })
const form = reactive(blank())
let specKey = 0
function load(p: AdminProduct | null | undefined): void {
  if (!p) return
  Object.assign(form, { ...p, price: String(p.price), oldPrice: p.oldPrice ? String(p.oldPrice) : '', specs: p.specs.map(([k, v]) => ({ k, v, key: ++specKey })) })
}
load(cur.value)
const slugTouched = ref(!isNew)
watch(() => form.name, n => { if (!slugTouched.value) form.slug = slugify(n) })

const types = computed(() => (opts.value?.types ?? []).filter(t => t.category === form.category).map(t => t.type))
const num = (s: string): number => Number(s.replace(/[.\s,₫]/g, ''))
const err = ref('')
const busy = ref(false)
/** Lỗi từng trường từ readValid (data.data[0].message), không có thì statusMessage. */
const issue = (e: unknown): string => (e as { data?: { data?: { message?: string }[] } }).data?.data?.[0]?.message ?? errMsg(e)

function body() {
  return {
    name: form.name, slug: form.slug, code: form.code, brand: form.brand, category: form.category, type: form.type, model: form.model,
    price: num(form.price), oldPrice: form.oldPrice.trim() ? num(form.oldPrice) : null, isNew: form.isNew, visible: form.visible,
    specs: form.specs.filter(s => s.k.trim() || s.v.trim()).map(s => [s.k, s.v]),
  }
}

async function save(): Promise<void> {
  const b = body()
  err.value = !(b.price > 0 && Number.isInteger(b.price)) ? 'Giá bán phải là số nguyên lớn hơn 0.'
    : b.oldPrice !== null && !(b.oldPrice > b.price) ? 'Giá cũ phải lớn hơn giá bán (hoặc để trống).' : ''
  if (err.value) return
  busy.value = true
  try {
    if (isNew) {
      const r = await adminFetch<{ id: number }>('/api/admin/products', { method: 'POST', body: b })
      adminToast(`Đã thêm ${b.code}`)
      await navigateTo(`/admin/san-pham/${r.id}`, { replace: true })
    } else {
      await adminFetch(`/api/admin/products/${id}`, { method: 'PATCH', body: b })
      adminToast(`Đã lưu ${b.code} · ghi nhật ký thao tác`)
      await refresh()
      load(cur.value)
    }
  } catch (e) { err.value = issue(e) } finally { busy.value = false }
}
</script>

<template>
  <AdminTop :title="isNew ? 'Thêm sản phẩm' : 'Sửa sản phẩm'">
    <NuxtLink class="btn btn-outline btn-sm" to="/admin/san-pham"><i class="ti ti-arrow-left" /> Danh sách</NuxtLink>
    <a v-if="cur?.visible" class="btn btn-outline btn-sm" :href="`/san-pham/${cur.slug}`" target="_blank" rel="noopener"><i class="ti ti-external-link" /> Xem trên web</a>
  </AdminTop>
  <main class="app-content">
    <p v-if="error" class="sub-err" role="alert">{{ errMsg(error) }}</p>
    <form v-else class="panel" novalidate @submit.prevent="save">
      <fieldset :disabled="!can('products.write')" style="border:0;padding:0;margin:0;min-width:0">
        <p v-if="!can('products.write')" class="box-note">Tài khoản của bạn chỉ xem được, không sửa được sản phẩm.</p>
        <div class="field"><label for="pName">Tên sản phẩm</label><input id="pName" v-model="form.name" maxlength="200"></div>
        <div class="grid-2" style="gap:0 12px">
          <div class="field"><label for="pSlug">Đường dẫn · /san-pham/…</label><input id="pSlug" v-model="form.slug" class="mono" maxlength="120" @input="slugTouched = true"></div>
          <div class="field"><label for="pCode">Mã hàng (mã hãng, khớp MISA)</label><input id="pCode" v-model="form.code" class="mono" maxlength="40" placeholder="538.01.111"></div>
          <div class="field"><label for="pCat">Danh mục</label>
            <select id="pCat" v-model="form.category"><option v-for="c in opts?.categories" :key="c.slug" :value="c.slug">{{ c.name }}</option></select></div>
          <div class="field"><label for="pType">Loại hàng</label><input id="pType" v-model="form.type" list="pTypes" maxlength="100">
            <datalist id="pTypes"><option v-for="t in types" :key="t" :value="t" /></datalist></div>
          <div class="field"><label for="pBrand">Thương hiệu</label><input id="pBrand" v-model="form.brand" list="pBrands" maxlength="60">
            <datalist id="pBrands"><option v-for="b in opts?.brands" :key="b" :value="b" /></datalist></div>
          <div class="field"><label for="pModel">Model</label><input id="pModel" v-model="form.model" maxlength="100"></div>
          <div class="field"><label for="pPrice">Giá bán (đồng, gồm VAT)</label><input id="pPrice" v-model="form.price" inputmode="numeric">
            <span v-if="num(form.price) > 0" class="sub-muted">{{ money(num(form.price)) }}</span></div>
          <div class="field"><label for="pOld">Giá cũ (gạch ngang, để trống nếu không có)</label><input id="pOld" v-model="form.oldPrice" inputmode="numeric">
            <span v-if="num(form.oldPrice) > 0" class="sub-muted">{{ money(num(form.oldPrice)) }}</span></div>
        </div>
        <div class="row-flex" style="gap:18px;margin-bottom:12px">
          <label class="row-flex"><input v-model="form.visible" type="checkbox"> Hiện trên website</label>
          <label class="row-flex"><input v-model="form.isNew" type="checkbox"> Gắn nhãn Mới</label>
        </div>

        <h3 style="font-size:14px">Thông số</h3>
        <div v-for="(s, i) in form.specs" :key="s.key" class="row-flex" style="flex-wrap:nowrap;margin-bottom:6px">
          <input v-model="s.k" class="input" style="flex:1;min-width:0" placeholder="Dung tích" :aria-label="`Tên thông số ${i + 1}`" maxlength="80">
          <input v-model="s.v" class="input" style="flex:2;min-width:0" placeholder="32 lít" :aria-label="`Giá trị thông số ${i + 1}`" maxlength="300">
          <button type="button" class="btn btn-outline btn-sm" aria-label="Bỏ dòng" @click="form.specs.splice(i, 1)"><i class="ti ti-x" /></button>
        </div>
        <button type="button" class="btn btn-outline btn-sm" @click="form.specs.push({ k: '', v: '', key: ++specKey })"><i class="ti ti-plus" /> Thêm thông số</button>

        <h3 style="font-size:14px;margin-top:16px">Ảnh</h3>
        <div v-if="cur?.images.length" class="row-flex"><img v-for="src in cur.images" :key="src" :src="src" alt="" class="th-img" style="width:72px;height:72px"></div>
        <p class="box-note">Tải ảnh lên sẽ làm cùng imgproxy ở bước sau; hiện chỉ xem ảnh đang có.</p>

        <p v-if="err" class="sub-err" role="alert">{{ err }}</p>
        <div class="actions">
          <NuxtLink class="btn btn-outline" to="/admin/san-pham">Huỷ</NuxtLink>
          <button class="btn btn-primary" :disabled="busy">{{ isNew ? 'Thêm sản phẩm' : 'Lưu thay đổi' }}</button>
        </div>
      </fieldset>
    </form>
  </main>
</template>
