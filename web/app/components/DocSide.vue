<script setup lang="ts">
defineProps<{ active: string }>()
</script>

<template>
  <nav class="side" aria-label="Trang thông tin">
    <b>Chính sách</b>
    <NuxtLink v-for="k in POL_ORDER" :key="k" :to="`/chinh-sach/${k}`" :class="{ on: active === k }">{{ polName(k) }}</NuxtLink>
    <b>Techhomes</b>
    <NuxtLink v-for="k in PAGE_ORDER" :key="k" :to="`/trang/${k}`" :class="{ on: active === k }">{{ PAGES[k]?.title }}</NuxtLink>
    <NuxtLink to="/khieu-nai" :class="{ on: active === 'gui-kn' }">Gửi khiếu nại</NuxtLink>
  </nav>
</template>
