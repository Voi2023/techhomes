<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
interface Row { fromPath: string; toPath: string; hits: number }

const can = useCan()
const q = ref('')
const page = ref(1)
const { data, refresh, error } = await useAsyncData('admin-redirects',
  () => adminFetch<{ items: Row[]; total: number; pageSize: number }>('/api/admin/redirects', { query: { q: q.value || undefined, page: page.value } }),
  { watch: [q, page] })
const pages = computed(() => Math.max(1, Math.ceil((data.value?.total ?? 0) / (data.value?.pageSize ?? 50))))
watch(q, () => { page.value = 1 })

/** Dòng đang sửa: from = '' là thêm mới. */
const edit = ref<{ from: string; fromPath: string; toPath: string } | null>(null)
const err = ref('')
const busy = ref(false)
const issue = (e: unknown): string => (e as { data?: { data?: { message?: string }[] } }).data?.data?.[0]?.message ?? errMsg(e)
const open = (r?: Row): void => { err.value = ''; edit.value = r ? { from: r.fromPath, fromPath: r.fromPath, toPath: r.toPath } : { from: '', fromPath: '', toPath: '' } }

async function save(): Promise<void> {
  const e = edit.value
  if (!e) return
  busy.value = true
  try {
    const r = await adminFetch<Row>('/api/admin/redirects', { method: e.from ? 'PATCH' : 'POST', body: e.from ? e : { fromPath: e.fromPath, toPath: e.toPath } })
    adminToast(`Đã lưu 301: ${r.fromPath} → ${r.toPath}`)
    edit.value = null
    await refresh()
  } catch (x) { err.value = issue(x) } finally { busy.value = false }
}

async function remove(r: Row): Promise<void> {
  if (!confirm(`Xoá chuyển hướng ${r.fromPath}? Link cũ sẽ trả về trang không tìm thấy.`)) return
  try {
    await adminFetch('/api/admin/redirects', { method: 'DELETE', query: { from: r.fromPath } })
    adminToast(`Đã xoá ${r.fromPath}`)
    await refresh()
  } catch (x) { adminToast(errMsg(x)) }
}
</script>

<template>
  <AdminTop title="Chuyển hướng 301">
    <button v-if="can('content.write')" class="btn btn-primary btn-sm" @click="open()"><i class="ti ti-plus" /> Thêm chuyển hướng</button>
  </AdminTop>
  <main class="app-content">
    <p class="box-note" style="margin-top:0">Link cũ techhomes.vn chuyển sang trang mới tương ứng để giữ thứ hạng Google. Dán cả URL cũng được, hệ thống tự bỏ tên miền.</p>
    <div class="toolbar">
      <input v-model.lazy.trim="q" type="search" placeholder="Tìm link cũ hoặc link mới…" aria-label="Tìm chuyển hướng">
    </div>
    <p v-if="error" class="sub-err" role="alert">{{ errMsg(error) }}</p>
    <div class="panel" style="padding:6px 8px">
      <div class="table-scroll"><table class="data">
        <thead><tr><th>Link cũ</th><th>Chuyển tới</th><th class="right">Lượt</th><th v-if="can('content.write')" /></tr></thead>
        <tbody>
          <tr v-for="r in data?.items" :key="r.fromPath">
            <td class="mono" style="word-break:break-all">{{ r.fromPath }}</td>
            <td class="mono" style="word-break:break-all"><a :href="r.toPath" target="_blank" rel="noopener">{{ r.toPath }}</a></td>
            <td class="right">{{ r.hits.toLocaleString('vi-VN') }}</td>
            <td v-if="can('content.write')" class="right" style="white-space:nowrap">
              <button class="btn btn-outline btn-sm" :aria-label="`Sửa ${r.fromPath}`" @click="open(r)"><i class="ti ti-pencil" /></button>
              <button class="btn btn-outline btn-sm" :aria-label="`Xoá ${r.fromPath}`" @click="remove(r)"><i class="ti ti-trash" /></button>
            </td>
          </tr>
          <tr v-if="data && !data.items.length"><td colspan="4" class="empty-state">Chưa có chuyển hướng nào{{ q ? ' khớp từ khoá' : '' }}</td></tr>
        </tbody>
      </table></div>
    </div>
    <div v-if="data && pages > 1" class="row-flex" style="justify-content:space-between;margin-top:10px">
      <span class="muted">{{ data.total.toLocaleString('vi-VN') }} dòng · trang {{ page }}/{{ pages }}</span>
      <span class="row-flex">
        <button class="btn btn-outline btn-sm" :disabled="page <= 1" @click="page--"><i class="ti ti-chevron-left" /> Trước</button>
        <button class="btn btn-outline btn-sm" :disabled="page >= pages" @click="page++">Sau <i class="ti ti-chevron-right" /></button>
      </span>
    </div>

    <AdminModal v-if="edit" :title="edit.from ? 'Sửa chuyển hướng' : 'Thêm chuyển hướng 301'" @close="edit = null">
      <form novalidate @submit.prevent="save">
        <div class="field"><label for="rFrom">Link cũ</label><input id="rFrom" v-model="edit.fromPath" class="mono" placeholder="/ten-trang-cu" maxlength="500"></div>
        <div class="field"><label for="rTo">Chuyển tới</label><input id="rTo" v-model="edit.toPath" class="mono" placeholder="/san-pham/…" maxlength="1000"></div>
        <p v-if="err" class="sub-err" role="alert">{{ err }}</p>
        <div class="actions"><button type="button" class="btn btn-outline" @click="edit = null">Huỷ</button><button class="btn btn-primary" :disabled="busy">Lưu</button></div>
      </form>
    </AdminModal>
  </main>
</template>
