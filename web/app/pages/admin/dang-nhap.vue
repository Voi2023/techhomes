<script setup lang="ts">
import adminBase from '~/assets/css/admin-base.css?inline'
import adminCss from '~/assets/css/admin.css?inline'

// Đăng nhập quản trị: email + mật khẩu → mã 6 số từ ứng dụng xác thực (2FA bắt buộc với mọi tài khoản).
// Lần đầu: quét mã QR để cài ứng dụng, nhập mã để xác nhận.
definePageMeta({ layout: false })
useHead({ style: [{ key: 'admin-css', innerHTML: adminBase + adminCss }] })
useHead({ title: 'Đăng nhập quản trị', bodyAttrs: { class: 'admin' }, meta: [{ name: 'robots', content: 'noindex, nofollow' }] })

const route = useRoute()
const me = useAdminMe()
const email = ref('')
const password = ref('')
const code = ref('')
const step = ref<1 | 2>(1)
const who = ref('')
const enroll = ref<{ secret: string; qr: string } | null>(null)
const err = ref('')
const busy = ref(false)
const codeInput = ref<HTMLInputElement>()
const emailInput = ref<HTMLInputElement>()

onMounted(() => emailInput.value?.focus())

const next = (): string => {
  const n = String(route.query.next ?? '')
  return n.startsWith('/admin') && !n.startsWith('//') ? n : '/admin'
}

async function submitPassword() {
  err.value = !email.value.trim() || !password.value ? 'Nhập email và mật khẩu.' : ''
  if (err.value) return
  busy.value = true
  try {
    const r = await $fetch<{ name: string; enroll: { secret: string; qr: string } | null }>('/api/admin/auth/login', { method: 'POST', body: { email: email.value, password: password.value } })
    who.value = r.name
    enroll.value = r.enroll
    password.value = ''
    step.value = 2
    await nextTick()
    codeInput.value?.focus()
  } catch (e) { err.value = errMsg(e) } finally { busy.value = false }
}

async function submitCode() {
  code.value = code.value.replace(/\D/g, '')
  err.value = code.value.length !== 6 ? 'Mã gồm 6 chữ số.' : ''
  if (err.value) return
  busy.value = true
  try {
    me.value = await $fetch<AdminMe>('/api/admin/auth/verify', { method: 'POST', body: { code: code.value } })
    await navigateTo(next())
  } catch (e) {
    err.value = errMsg(e)
    code.value = ''
    const status = (e as { statusCode?: number }).statusCode
    if (status === 401 || status === 423) back(err.value)
  } finally { busy.value = false }
}

function back(msg = '') {
  step.value = 1
  enroll.value = null
  code.value = ''
  err.value = msg
}

/** Secret chia nhóm 4 ký tự cho dễ gõ tay. */
const secretGroups = computed(() => enroll.value?.secret.match(/.{1,4}/g)?.join(' ') ?? '')
</script>

<template>
  <main class="login">
    <div class="login-card">
      <img src="/logo.svg" alt="Techhomes">
      <form v-if="step === 1" novalidate @submit.prevent="submitPassword">
        <h1>Đăng nhập quản trị</h1>
        <p class="sub">Dành cho nhân viên bán hàng, điều phối, kế toán, quản lý.</p>
        <div class="field"><label for="email">Email</label><input id="email" ref="emailInput" v-model="email" type="email" name="email" autocomplete="username"></div>
        <div class="field"><label for="pass">Mật khẩu</label><input id="pass" v-model="password" type="password" name="password" autocomplete="current-password"></div>
        <p v-if="err" class="err" role="alert">{{ err }}</p>
        <button class="btn btn-primary" :disabled="busy">{{ busy ? 'Đang kiểm tra…' : 'Tiếp tục' }}</button>
      </form>

      <form v-else novalidate @submit.prevent="submitCode">
        <h1>{{ enroll ? 'Cài xác thực 2 lớp' : 'Xác thực 2 lớp' }}</h1>
        <template v-if="enroll">
          <p class="sub">{{ who }} · lần đầu đăng nhập. Mở <b>Google Authenticator</b> hoặc <b>Microsoft Authenticator</b> trên điện thoại, chọn thêm tài khoản và quét mã này.</p>
          <!-- eslint-disable-next-line vue/no-v-html -- SVG do server sinh từ otpauth URI, không có nội dung người dùng -->
          <div class="qr" aria-label="Mã QR cài xác thực 2 lớp" role="img" v-html="enroll.qr" />
          <p class="sub">Không quét được? Nhập tay mã: <span class="mono secret">{{ secretGroups }}</span></p>
        </template>
        <p v-else class="sub">{{ who }}. Mở ứng dụng xác thực trên điện thoại, nhập mã 6 số.</p>
        <div class="field">
          <label for="code">Mã 6 số</label>
          <input id="code" ref="codeInput" v-model="code" class="otp" name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" @input="code.length === 6 && submitCode()">
        </div>
        <p v-if="err" class="err" role="alert">{{ err }}</p>
        <button class="btn btn-primary" :disabled="busy">{{ busy ? 'Đang kiểm tra…' : 'Đăng nhập' }}</button>
        <p class="sub" style="margin-top:12px"><button type="button" class="btn btn-outline btn-sm" @click="back()">Quay lại</button></p>
      </form>
      <p class="demo">Sai 5 lần: khoá 15 phút. Mất điện thoại: nhờ chủ đặt lại 2FA ở Tài khoản & quyền.</p>
    </div>
  </main>
</template>

<style scoped>
.login{min-height:100vh;display:grid;place-items:center;padding:24px;background:var(--bg)}
.login-card{width:100%;max-width:400px;background:#fff;border:1px solid var(--border);border-radius:14px;box-shadow:var(--shadow);padding:28px}
.login-card img{height:34px;margin-bottom:18px}
.login-card h1{font-size:20px;margin:0 0 4px}
.login-card .sub{color:var(--muted);font-size:13.3px;margin:0 0 16px}
.login-card .btn-primary{width:100%}
.err{color:var(--danger);font-size:12.5px;margin:0 0 10px}
.otp{letter-spacing:.5em;font-size:20px;text-align:center}
.qr{width:200px;margin:0 auto 12px}
.qr :deep(svg){width:100%;height:auto;display:block}
.secret{word-spacing:.3em;user-select:all}
.demo{margin-top:18px;font-size:12.5px;color:var(--muted);border-top:1px dashed var(--border);padding-top:12px}
</style>
