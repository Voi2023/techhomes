<script setup lang="ts">
// Tài khoản & quyền (chỉ chủ). Người nghỉ việc: khoá, không xoá. 2FA bắt buộc với mọi tài khoản.
definePageMeta({ layout: 'admin', middleware: 'admin', perm: 'users.manage' })
interface Row { id: number; email: string; name: string; role: Role; stores: number[]; has2fa: boolean; lastLoginAt: string | null; disabledAt: string | null; disabledNote: string | null; locked: boolean }

const me = useAdminMe()
const { data: users, refresh } = await useAsyncData('admin-users', () => adminFetch<Row[]>('/api/admin/users'))
const edit = ref<{ id?: number; email: string; name: string; role: Role; stores: number[]; disabled: boolean; disabledNote: string } | null>(null)
const current = computed(() => users.value?.find(u => u.id === edit.value?.id))
const newPassword = ref<{ email: string; password: string } | null>(null)
const err = ref('')
const busy = ref(false)
const roleKeys = Object.keys(ROLES) as Role[]

const storeNames = (s: number[]): string => s.length === SHOWROOMS.length ? 'Tất cả' : s.map(i => SHOWROOMS[i]?.name.replace(/^(Showroom|Kho) /, '')).join(', ')
const when = (d: string | null): string => d ? new Date(d).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' }) : 'Chưa đăng nhập'

function open(u?: Row) {
  err.value = ''
  edit.value = u
    ? { id: u.id, email: u.email, name: u.name, role: u.role, stores: [...u.stores], disabled: !!u.disabledAt, disabledNote: u.disabledNote ?? '' }
    : { email: '', name: '', role: 'sales', stores: [0], disabled: false, disabledNote: '' }
}

async function call(body: Record<string, unknown>, done: string) {
  if (!edit.value) return
  busy.value = true
  err.value = ''
  try {
    const r = edit.value.id
      ? await adminFetch<{ password?: string }>(`/api/admin/users/${edit.value.id}`, { method: 'PATCH', body })
      : await adminFetch<{ password: string }>('/api/admin/users', { method: 'POST', body })
    if (r.password) newPassword.value = { email: edit.value.email, password: r.password }
    adminToast(done)
    await refresh()
    if (!edit.value.id || body.resetPassword || body.reset2fa || body.unlock) edit.value = null
  } catch (e) { err.value = errMsg(e) } finally { busy.value = false }
}

function save() {
  const e = edit.value!
  if (!e.id) return call({ email: e.email, name: e.name, role: e.role, stores: e.stores }, 'Đã tạo tài khoản')
  return call({ name: e.name, role: e.role, stores: e.stores, disabled: e.disabled, disabledNote: e.disabledNote }, 'Đã lưu').then(() => { if (!err.value) edit.value = null })
}
const confirmDo = (msg: string, body: Record<string, unknown>, done: string) => { if (confirm(msg)) call(body, done) }
function copy(s: string) { navigator.clipboard?.writeText(s).then(() => adminToast('Đã chép mật khẩu')) }
</script>

<template>
  <AdminTop title="Tài khoản & quyền">
    <button class="btn btn-primary btn-sm" @click="open()"><i class="ti ti-user-plus" /> Thêm tài khoản</button>
  </AdminTop>
  <main class="app-content">
    <div class="box-note">Mọi tài khoản đăng nhập bằng mật khẩu + mã 2 lớp (2FA) từ ứng dụng xác thực. Người nghỉ việc: <b>khoá</b> tài khoản, không xoá, để giữ lịch sử thao tác. Mọi thay đổi ở đây ghi vào Nhật ký thao tác.</div>
    <div class="panel" style="padding:6px 8px">
      <div class="table-scroll"><table class="data wide">
        <thead><tr><th>Người dùng</th><th>Vai trò</th><th>Showroom / kho</th><th>2FA</th><th>Đăng nhập cuối</th><th>Trạng thái</th></tr></thead>
        <tbody>
          <tr v-for="u in users" :key="u.id" class="row-link" tabindex="0" @click="open(u)" @keydown.enter="open(u)">
            <td><b>{{ u.name }}</b><span class="sub-muted">{{ u.email }}</span></td>
            <td>{{ ROLES[u.role] }}</td>
            <td>{{ storeNames(u.stores) }}</td>
            <td><span class="badge" :class="u.has2fa ? 'green' : 'amber'">{{ u.has2fa ? 'Đã cài' : 'Chờ cài lần đầu' }}</span></td>
            <td>{{ when(u.lastLoginAt) }}</td>
            <td>
              <span v-if="u.disabledAt" class="badge gray">Đã khoá</span>
              <span v-else-if="u.locked" class="badge red">Tạm khoá (sai 5 lần)</span>
              <span v-else class="badge green">Đang dùng</span>
              <span v-if="u.disabledNote" class="sub-muted">{{ u.disabledNote }}</span>
            </td>
          </tr>
        </tbody>
      </table></div>
    </div>
  </main>

  <AdminModal v-if="edit" :title="edit.id ? edit.name : 'Thêm tài khoản'" @close="edit = null">
    <form novalidate @submit.prevent="save">
      <div class="field"><label for="uEmail">Email đăng nhập</label><input id="uEmail" v-model="edit.email" type="email" :readonly="!!edit.id" autocomplete="off"></div>
      <div class="field"><label for="uName">Họ tên</label><input id="uName" v-model="edit.name" autocomplete="off"></div>
      <div class="field"><label for="uRole">Vai trò</label>
        <select id="uRole" v-model="edit.role" :disabled="edit.id === me?.id"><option v-for="r in roleKeys" :key="r" :value="r">{{ ROLES[r] }}</option></select>
      </div>
      <fieldset class="field" style="border:0;padding:0;margin:0 0 12px"><legend style="font-size:12.5px;font-weight:600;margin-bottom:6px">Showroom / kho được thấy</legend>
        <label v-for="(s, i) in SHOWROOMS" :key="s.name" class="row-flex" style="gap:6px;font-weight:500"><input v-model="edit.stores" type="checkbox" :value="i"> {{ s.name }}</label>
      </fieldset>
      <template v-if="edit.id && edit.id !== me?.id">
        <label class="row-flex" style="gap:6px"><input v-model="edit.disabled" type="checkbox"> Khoá tài khoản (nghỉ việc)</label>
        <div v-if="edit.disabled" class="field" style="margin-top:8px"><label for="uNote">Ghi chú</label><input id="uNote" v-model="edit.disabledNote" placeholder="VD: Nghỉ việc 31/10/2026"></div>
      </template>
      <p v-if="err" class="sub-err" role="alert">{{ err }}</p>
      <div v-if="edit.id && current" class="row-flex" style="margin-top:14px;flex-wrap:wrap">
        <button v-if="current.locked" type="button" class="btn btn-outline btn-sm" :disabled="busy" @click="call({ unlock: true }, 'Đã mở khoá')"><i class="ti ti-lock-open" /> Mở khoá đăng nhập sai</button>
        <button type="button" class="btn btn-outline btn-sm" :disabled="busy" @click="confirmDo(`Đặt lại 2FA cho ${current.name}? Lần đăng nhập tới họ sẽ quét mã QR mới.`, { reset2fa: true }, 'Đã đặt lại 2FA')"><i class="ti ti-device-mobile" /> Đặt lại 2FA (mất điện thoại)</button>
        <button type="button" class="btn btn-outline btn-sm" :disabled="busy" @click="confirmDo(`Tạo mật khẩu mới cho ${current.name}?`, { resetPassword: true }, 'Đã tạo mật khẩu mới')"><i class="ti ti-key" /> Đặt lại mật khẩu</button>
      </div>
      <div class="actions"><button type="button" class="btn btn-outline" @click="edit = null">Huỷ</button><button class="btn btn-primary" :disabled="busy">{{ edit.id ? 'Lưu' : 'Tạo tài khoản' }}</button></div>
    </form>
  </AdminModal>

  <AdminModal v-if="newPassword" title="Mật khẩu tạm" @close="newPassword = null">
    <p>Gửi cho <b>{{ newPassword.email }}</b> qua kênh riêng (Zalo, gặp trực tiếp). Mật khẩu chỉ hiện <b>một lần</b>.</p>
    <p class="mono" style="font-size:20px;letter-spacing:.06em;user-select:all">{{ newPassword.password }}</p>
    <p class="sub-muted">Lần đăng nhập đầu, người dùng quét mã QR để cài 2FA, sau đó tự đổi mật khẩu (biểu tượng chìa khoá ở góc dưới menu).</p>
    <div class="actions"><button class="btn btn-outline" @click="copy(newPassword.password)"><i class="ti ti-copy" /> Chép</button><button class="btn btn-primary" @click="newPassword = null">Đã gửi</button></div>
  </AdminModal>
</template>
