<script setup lang="ts">
// Thanh tiêu đề trang quản trị: nút menu (màn hình nhỏ) + tiêu đề + nút thao tác (slot).
defineProps<{ title: string }>()
const sideOpen = useState('admin-side', () => false)
useHead({ title: 'Quản trị' })
</script>

<template>
  <header class="app-topbar">
    <div class="row-flex">
      <button class="menu-btn" aria-label="Mở menu" @click="sideOpen = !sideOpen"><i class="ti ti-menu-2" /></button>
      <h1>{{ title }}</h1>
    </div>
    <div class="row-flex"><slot /></div>
  </header>
</template>
