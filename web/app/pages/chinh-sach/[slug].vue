<script setup lang="ts">
const route = useRoute()
const key = String(route.params.slug)
const d = POLS[key]
if (!d) throw createError({ statusCode: 404, statusMessage: 'Không tìm thấy trang', fatal: true })
const first = d.body.find(([t]) => t === 'lead' || t === 'p')?.[1]
useSeoMeta({ title: d.title, description: String(first ?? d.title).replace(/[⟦⟧]/g, '').slice(0, 160) })
</script>

<template>
  <div class="wrap">
    <div class="crumb"><NuxtLink to="/">Trang chủ</NuxtLink><span>/</span><span>{{ d.title }}</span></div>
    <p class="legend"><mark>Vàng</mark> = Techhomes cần điền · <mark class="prop">Xanh</mark> = cam kết mới cần duyệt · cuối trang có lý do sửa so với bản cũ</p>
    <div class="doclayout">
      <DocSide :active="key" />
      <article class="doc">
        <h1>{{ d.title }}</h1>
        <div v-if="d.law" class="lawline">Căn cứ: {{ d.law }} · cập nhật 09/11/2026</div>
        <DocBlock v-for="(b, i) in d.body" :key="i" :b="b" />
        <p v-if="key === 'khieu-nai'" style="margin-top:18px"><NuxtLink class="btn" to="/khieu-nai">Gửi khiếu nại ngay</NuxtLink></p>
        <details v-if="d.changed" class="changed"><summary>Thay đổi so với bản cũ</summary><DocBlock :b="['ul', d.changed]" /></details>
      </article>
    </div>
  </div>
</template>
