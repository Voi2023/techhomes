<script setup lang="ts">
// Hàm titleTemplate không đặt được trong nuxt.config (không serialize), nên đặt ở đây.
useHead({ titleTemplate: (t?: string) => (t ? `${t} · Techhomes` : 'Techhomes — Phụ kiện và thiết bị nội thất chính hãng') })
</script>

<template>
  <NuxtLayout><NuxtPage /></NuxtLayout>
</template>
