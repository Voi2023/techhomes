<script setup lang="ts">
const emit = defineEmits<{ close: [] }>()
const current = ref('')
const next = ref('')
const again = ref('')
const err = ref('')
const busy = ref(false)

async function save() {
  err.value = next.value.length < 10 ? 'Mật khẩu mới tối thiểu 10 ký tự.' : next.value !== again.value ? 'Hai lần nhập mật khẩu mới chưa khớp.' : ''
  if (err.value) return
  busy.value = true
  try {
    await adminFetch('/api/admin/auth/password', { method: 'POST', body: { current: current.value, next: next.value } })
    adminToast('Đã đổi mật khẩu. Các thiết bị khác đã bị đăng xuất.')
    emit('close')
  } catch (e) { err.value = errMsg(e) } finally { busy.value = false }
}
</script>

<template>
  <AdminModal title="Đổi mật khẩu" @close="emit('close')">
    <form novalidate @submit.prevent="save">
      <div class="field"><label for="pwCur">Mật khẩu hiện tại</label><input id="pwCur" v-model="current" type="password" autocomplete="current-password"></div>
      <div class="field"><label for="pwNew">Mật khẩu mới (tối thiểu 10 ký tự)</label><input id="pwNew" v-model="next" type="password" autocomplete="new-password"></div>
      <div class="field"><label for="pwAgain">Nhập lại mật khẩu mới</label><input id="pwAgain" v-model="again" type="password" autocomplete="new-password"></div>
      <p v-if="err" class="sub-err" role="alert">{{ err }}</p>
      <div class="actions"><button type="button" class="btn btn-outline" @click="emit('close')">Huỷ</button><button class="btn btn-primary" :disabled="busy">Lưu</button></div>
    </form>
  </AdminModal>
</template>
