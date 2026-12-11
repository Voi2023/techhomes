<script setup lang="ts">
import '@tabler/icons-webfont/dist/tabler-icons.min.css'
import adminBase from '~/assets/css/admin-base.css?inline'
import adminCss from '~/assets/css/admin.css?inline'

const me = useAdminMe()
useHead({ style: [{ key: 'admin-css', innerHTML: adminBase + adminCss }] })
const summary = useAdminSummary()
const route = useRoute()
const sideOpen = useState('admin-side', () => false)
const toastMsg = useAdminToast()
const can = useCan()
const pwOpen = ref(false)

useHead({ bodyAttrs: { class: 'admin portal-ban' }, meta: [{ name: 'robots', content: 'noindex, nofollow' }] })
onMounted(refreshSummary)
watch(() => route.path, () => { sideOpen.value = false; refreshSummary() })

const initials = computed(() => (me.value?.name ?? '').split(/\s+/).slice(-2).map(w => w[0]).join('').toUpperCase())
const isOn = (to?: string) => !!to && (to === '/admin' ? route.path === '/admin' : route.path.startsWith(to))

async function logout() {
  await $fetch('/api/admin/auth/logout', { method: 'POST' }).catch(() => null)
  me.value = null
  await navigateTo('/admin/dang-nhap')
}
</script>

<template>
  <div class="app-shell">
    <aside id="side" class="app-sidebar" :class="{ open: sideOpen }">
      <div class="app-brand">
        <a class="logo" href="/" title="Xem website"><img src="/logo.svg" alt="Techhomes"></a>
        <span class="portal-pill"><span class="dot" />Quản trị</span>
      </div>
      <nav class="app-nav" aria-label="Menu quản trị">
        <template v-for="[group, items] in ADMIN_NAV" :key="group">
          <div class="app-nav-group"><span>{{ group }}</span></div>
          <div class="app-nav-items">
            <template v-for="it in items" :key="it.label">
              <NuxtLink v-if="it.to && (!it.perm || can(it.perm))" :to="it.to" :class="{ on: isOn(it.to) }">
                <i class="ti" :class="it.icon" /><span>{{ it.label }}</span>
                <b v-if="summary && it.badge && it.badge(summary)" class="n">{{ it.badge(summary) }}</b>
              </NuxtLink>
              <a v-else class="locked" :title="it.later ? `Làm ở ${it.later}` : 'Tài khoản của bạn không có quyền'" aria-disabled="true">
                <i class="ti" :class="it.icon" /><span>{{ it.label }}</span><i class="ti ti-lock" style="margin-left:auto;font-size:14px" />
              </a>
            </template>
          </div>
        </template>
      </nav>
      <div v-if="me" class="app-user">
        <span class="avatar">{{ initials }}</span>
        <div class="who"><b>{{ me.name }}</b><span>{{ ROLES[me.role] }}</span></div>
        <button class="icon-btn" title="Đổi mật khẩu" aria-label="Đổi mật khẩu" @click="pwOpen = true"><i class="ti ti-key" /></button>
        <button class="icon-btn" title="Đăng xuất" aria-label="Đăng xuất" @click="logout"><i class="ti ti-logout" /></button>
      </div>
    </aside>
    <div class="app-main">
      <slot />
    </div>
    <div v-if="sideOpen" class="side-scrim" @click="sideOpen = false" />
    <AdminPasswordDialog v-if="pwOpen" @close="pwOpen = false" />
    <div v-if="toastMsg" class="toast" role="status">{{ toastMsg }}</div>
  </div>
</template>

<style>
.app-nav a.locked{opacity:.45;cursor:not-allowed}
.app-user .icon-btn{background:none;border:0;color:inherit;cursor:pointer;padding:4px;font-size:18px}
.side-scrim{position:fixed;inset:0;background:rgba(0,0,0,.3);z-index:25}
@media (min-width:981px){.side-scrim{display:none}}
</style>
