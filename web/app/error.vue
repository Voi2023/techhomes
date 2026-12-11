<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()
const notFound = computed(() => props.error.statusCode === 404)
useHead({ title: `${notFound.value ? 'Không tìm thấy trang' : 'Có lỗi xảy ra'} · Techhomes` })
</script>

<template>
  <NuxtLayout>
    <main class="wrap" style="padding:48px 0">
      <div class="empty">
        <h1 style="margin:0 0 8px">{{ notFound ? 'Không tìm thấy trang' : 'Có lỗi xảy ra' }}</h1>
        <p>{{ notFound ? (error.statusMessage || 'Trang này không còn hoặc đường dẫn bị gõ sai.') : 'Anh/chị thử tải lại trang, hoặc gọi hotline để được hỗ trợ.' }}</p>
        <p><button class="btn" @click="clearError({ redirect: '/' })">Về trang chủ</button> <NuxtLink class="btn ghost" to="/san-pham">Xem sản phẩm</NuxtLink></p>
      </div>
    </main>
  </NuxtLayout>
</template>
