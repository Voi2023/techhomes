<script setup lang="ts">
const route = useRoute()
const key = String(route.params.slug)
const d = PAGES[key]
if (!d) throw createError({ statusCode: 404, statusMessage: 'Không tìm thấy trang', fatal: true })
const isProj = key.startsWith('du-an-')
const first = d.body.find(([t]) => t === 'lead' || t === 'p')?.[1]
useSeoMeta({ title: d.title, description: String(first ?? d.title).replace(/[⟦⟧]/g, '').slice(0, 160) })
</script>

<template>
  <div class="wrap">
    <div class="crumb">
      <NuxtLink to="/">Trang chủ</NuxtLink>
      <template v-if="isProj"><span>/</span><NuxtLink to="/du-an">Dự án</NuxtLink></template>
      <span>/</span><span>{{ d.title }}</span>
    </div>
    <div class="doclayout" :class="{ solo: isProj }">
      <DocSide v-if="!isProj" :active="key" />
      <article class="doc">
        <h1>{{ d.title }}</h1>
        <div v-if="d.law" class="lawline">Căn cứ: {{ d.law }} · cập nhật 09/11/2026</div>
        <DocBlock v-for="(b, i) in d.body" :key="i" :b="b" />
        <details v-if="d.changed" class="changed"><summary>Thay đổi so với bản cũ</summary><DocBlock :b="['ul', d.changed]" /></details>
      </article>
    </div>
  </div>
</template>
