<script setup lang="ts">
// Nhập sản phẩm từ Excel: chọn file → server đối chiếu (chưa ghi) → xem trước → bấm nhập mới ghi.
definePageMeta({ layout: 'admin', middleware: 'admin', perm: 'products.write' })
type Diff = Partial<Record<SheetKey, unknown>>
interface Result {
  applied: boolean; total: number; create: number; update: number; same: number
  fields: Partial<Record<SheetKey, number>>; errors: ImportError[]
  newSample: { line: number; code: string; name: string; price: number; visible: boolean }[]
  updateSample: { line: number; code: string; name: string; set: Diff; before: Diff }[]
}
const MAX_MB = 25
const SHOW_ERRORS = 300

const file = ref<File | null>(null)
const parsed = ref<ParsedSheet | null>(null)
const result = ref<Result | null>(null)
const busy = ref<'' | 'read' | 'check' | 'apply'>('')
const err = ref('')
const n = (x: number): string => x.toLocaleString('vi-VN')
const writes = computed(() => (result.value ? result.value.create + result.value.update : 0))

const send = (apply: boolean): Promise<Result> => adminFetch<Result>('/api/admin/products/import',
  { method: 'POST', body: { apply, file: file.value?.name ?? '', rows: parsed.value?.rows ?? [] } })

async function readFile(f: File): Promise<string> {
  if (f.size > MAX_MB * 1024 * 1024) return `File lớn hơn ${MAX_MB} MB. Tách thành nhiều file.`
  try {
    parsed.value = await readProductSheet(f)
  } catch (x) {
    return x instanceof Error ? x.message : 'Không đọc được file Excel này.'
  }
  const rows = parsed.value.rows.length
  if (!rows) return 'Sheet có cột "Mã hàng" nhưng chưa có dòng nào.'
  if (rows > SHEET_MAX_ROWS) return `File có ${n(rows)} dòng; mỗi lần nhập tối đa ${n(SHEET_MAX_ROWS)}.`
  return ''
}

async function pick(e: Event): Promise<void> {
  const input = e.target as HTMLInputElement
  const f = input.files?.[0]
  input.value = ''
  if (!f) return
  file.value = f; parsed.value = null; result.value = null
  busy.value = 'read'
  err.value = await readFile(f)
  if (err.value) { busy.value = ''; return }
  busy.value = 'check'
  try { result.value = await send(false) } catch (x) { err.value = errMsg(x) } finally { busy.value = '' }
}

async function apply(): Promise<void> {
  const r = result.value
  if (!r || !confirm(`Ghi ${n(writes.value)} sản phẩm: ${n(r.create)} mã mới, ${n(r.update)} mã sửa?${r.errors.length ? `\n${n(r.errors.length)} dòng lỗi sẽ bỏ qua.` : ''}`)) return
  busy.value = 'apply'
  try {
    result.value = await send(true)
    adminToast(`Đã nhập ${n(result.value.create)} mã mới, sửa ${n(result.value.update)} mã`)
  } catch (x) { err.value = errMsg(x) } finally { busy.value = '' }
}

function show(k: SheetKey, v: unknown): string {
  if (v === null || v === '' || (Array.isArray(v) && !v.length)) return '(trống)'
  if (k === 'price' || k === 'oldPrice') return money(v as number)
  if (typeof v === 'boolean') return v ? 'Có' : 'Không'
  if (k === 'images') return `${(v as unknown[]).length} ảnh`
  if (k === 'specs') return `${(v as unknown[]).length} thông số`
  return String(v)
}

const exporting = ref(false)
async function exportAll(): Promise<void> {
  exporting.value = true
  try {
    const rows = await adminFetch<Record<string, unknown>[]>('/api/admin/products/export')
    await downloadSheet(rows, `techhomes_san-pham_${new Date().toISOString().slice(0, 10)}.xlsx`, SHEET_COLS.map(c => c.label))
  } catch (x) { adminToast(errMsg(x)) } finally { exporting.value = false }
}
const downloadErrors = (): Promise<void> => downloadSheet(
  (result.value?.errors ?? []).map(e => ({ 'Dòng': e.line, 'Cột': e.col, 'Lỗi': e.msg })), `loi-nhap_${file.value?.name ?? 'excel'}.xlsx`)
const BUSY_TEXT = { read: 'Đang đọc file…', check: 'Đang đối chiếu với sản phẩm hiện có…', apply: 'Đang ghi vào hệ thống…' } as const
</script>

<template>
  <AdminTop title="Nhập sản phẩm từ Excel">
    <button class="btn btn-outline btn-sm" :disabled="exporting" @click="exportAll"><i class="ti ti-download" /> {{ exporting ? 'Đang xuất…' : 'Xuất Excel (làm file mẫu)' }}</button>
    <NuxtLink class="btn btn-outline btn-sm" to="/admin/san-pham"><i class="ti ti-arrow-left" /> Sản phẩm</NuxtLink>
  </AdminTop>
  <main class="app-content" style="max-width:1000px">
    <div class="box-note">
      <b>Cột nhận:</b> {{ SHEET_COLS.map(c => c.label).join(' · ') }}. Không cần đúng thứ tự, có dấu hay không đều được; cột khác bỏ qua.<br>
      Khớp theo <b>Mã hàng</b> (533.09.989 = 53309989). Mã đã có: chỉ sửa ô có giá trị, <b>ô trống giữ nguyên</b>, ghi <b>-</b> để xoá (Model, Giá cũ, Ảnh, Thông số).
      Mã mới cần đủ Tên sản phẩm, Thương hiệu, Danh mục, Loại hàng, Giá bán; không có cột "Hiện trên web" thì <b>mã mới để ẩn</b>.<br>
      Thông số: mỗi dòng một "Tên: giá trị". Ảnh: link http(s), cách nhau bằng xuống dòng. Dòng lỗi bị bỏ qua, không chặn các dòng đúng.
    </div>

    <label class="drop" style="display:block;cursor:pointer">
      <i class="ti ti-file-spreadsheet" /><br>
      <template v-if="file"><b style="color:var(--ink)">{{ file.name }}</b><br>{{ (file.size / 1024 / 1024).toFixed(1) }} MB<span v-if="parsed"> · sheet "{{ parsed.sheet }}" · {{ n(parsed.rows.length) }} dòng</span></template>
      <template v-else><b style="color:var(--ink)">Chọn file Excel</b><br>.xlsx, .xls hoặc .csv, tối đa {{ MAX_MB }} MB</template>
      <input type="file" accept=".xlsx,.xls,.csv" class="sr-only" :disabled="!!busy" @change="pick">
    </label>
    <p v-if="busy" class="muted" role="status" style="margin-top:10px"><i class="ti ti-loader-2" /> {{ BUSY_TEXT[busy] }}</p>
    <p v-if="err" class="sub-err" role="alert" style="margin-top:10px">{{ err }}</p>

    <template v-if="parsed && result">
      <div class="panel" style="margin-top:14px">
        <div class="row-flex">
          <b>{{ result.applied ? 'Đã nhập xong' : 'Xem trước, chưa ghi' }} · {{ n(result.total) }} dòng</b>
          <span class="badge green">{{ n(result.create) }} mã mới</span>
          <span class="badge blue">{{ n(result.update) }} mã sửa</span>
          <span class="badge gray">{{ n(result.same) }} không đổi</span>
          <span class="badge" :class="result.errors.length ? 'red' : 'gray'">{{ n(result.errors.length) }} lỗi</span>
        </div>
        <p class="muted" style="margin:8px 0 0">
          Cột đọc được: {{ parsed.cols.map(k => SHEET_LABEL[k]).join(', ') }}<span v-if="parsed.ignored.length"> · bỏ qua: {{ parsed.ignored.join(', ') }}</span>
        </p>
        <p v-if="result.update" class="muted" style="margin:4px 0 0">
          Ô sẽ sửa: {{ (Object.entries(result.fields) as [SheetKey, number][]).map(([k, c]) => `${SHEET_LABEL[k]} ${n(c)}`).join(' · ') }}
        </p>
        <div class="row-flex" style="margin-top:12px">
          <button v-if="!result.applied" class="btn btn-primary" :disabled="!writes || !!busy" @click="apply"><i class="ti ti-upload" /> Nhập {{ n(writes) }} sản phẩm</button>
          <NuxtLink v-else class="btn btn-primary" to="/admin/san-pham">Xem danh sách sản phẩm</NuxtLink>
          <button v-if="result.errors.length" class="btn btn-outline" @click="downloadErrors"><i class="ti ti-download" /> Tải danh sách lỗi</button>
        </div>
      </div>

      <div v-if="result.errors.length" class="panel" style="margin-top:14px">
        <h3 style="margin:0 0 8px">Dòng lỗi (bỏ qua khi nhập)</h3>
        <div class="table-scroll" style="max-height:360px"><table class="data">
          <thead><tr><th>Dòng</th><th>Cột</th><th>Lỗi</th></tr></thead>
          <tbody>
            <tr v-for="(e, i) in result.errors.slice(0, SHOW_ERRORS)" :key="i"><td class="mono">{{ n(e.line) }}</td><td>{{ e.col }}</td><td>{{ e.msg }}</td></tr>
            <tr v-if="result.errors.length > SHOW_ERRORS"><td colspan="3" class="muted">… {{ n(result.errors.length - SHOW_ERRORS) }} dòng khác, bấm "Tải danh sách lỗi" để xem đủ</td></tr>
          </tbody>
        </table></div>
      </div>

      <div v-if="result.updateSample.length" class="panel" style="margin-top:14px">
        <h3 style="margin:0 0 8px">Mã sửa <span class="muted" style="font-weight:400">· {{ result.update > result.updateSample.length ? `${result.updateSample.length} dòng đầu` : 'tất cả' }}</span></h3>
        <div class="table-scroll" style="max-height:360px"><table class="data">
          <thead><tr><th>Dòng</th><th>Sản phẩm</th><th>Thay đổi</th></tr></thead>
          <tbody>
            <tr v-for="u in result.updateSample" :key="u.line">
              <td class="mono">{{ n(u.line) }}</td>
              <td><b>{{ u.name }}</b><span class="sub-muted mono">{{ u.code }}</span></td>
              <td><div v-for="k in (Object.keys(u.set) as SheetKey[])" :key="k">{{ SHEET_LABEL[k] }}: <s class="muted">{{ show(k, u.before[k]) }}</s> → <b>{{ show(k, u.set[k]) }}</b></div></td>
            </tr>
          </tbody>
        </table></div>
      </div>

      <div v-if="result.newSample.length" class="panel" style="margin-top:14px">
        <h3 style="margin:0 0 8px">Mã mới <span class="muted" style="font-weight:400">· {{ result.create > result.newSample.length ? `${result.newSample.length} dòng đầu` : 'tất cả' }}</span></h3>
        <div class="table-scroll" style="max-height:360px"><table class="data">
          <thead><tr><th>Dòng</th><th>Sản phẩm</th><th class="right">Giá bán</th><th>Trên web</th></tr></thead>
          <tbody>
            <tr v-for="p in result.newSample" :key="p.line">
              <td class="mono">{{ n(p.line) }}</td>
              <td><b>{{ p.name }}</b><span class="sub-muted mono">{{ p.code }}</span></td>
              <td class="right">{{ money(p.price) }}</td>
              <td><span class="badge" :class="p.visible ? 'green' : 'gray'">{{ p.visible ? 'Hiện' : 'Ẩn' }}</span></td>
            </tr>
          </tbody>
        </table></div>
      </div>
    </template>
  </main>
</template>
