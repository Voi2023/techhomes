<script setup lang="ts">
useSeoMeta({ title: 'Dự án đã thi công', description: 'Nhà hàng, căn hộ, bếp gia đình tại TP.HCM.' })
</script>

<template>
  <div class="wrap">
    <div class="crumb"><NuxtLink to="/">Trang chủ</NuxtLink><span>/</span><span>Dự án</span></div>
    <div class="chead"><div><h1>Dự án đã thi công</h1><p>Nhà hàng, căn hộ, bếp gia đình tại TP.HCM.</p></div></div>
    <div class="projects">
      <NuxtLink v-for="p in PROJECTS" :key="p.slug" class="proj" :to="`/trang/${p.slug}`"><img :src="p.img" alt="" loading="lazy"><b>{{ p.name }}</b><span>{{ p.sub }}</span></NuxtLink>
    </div>
    <div style="height:56px" />
  </div>
</template>
