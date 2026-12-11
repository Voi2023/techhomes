<script setup lang="ts">
type Hit = Pick<Product, 'slug' | 'name' | 'brand' | 'code' | 'images'>
const route = useRoute()
const q = ref(typeof route.query.q === 'string' ? route.query.q : '')
const hits = ref<Hit[]>([])
const open = ref(false)
let t: ReturnType<typeof setTimeout> | undefined

watch(q, v => {
  clearTimeout(t)
  open.value = !!v.trim()
  if (v.trim().length < 2) { hits.value = []; return }
  t = setTimeout(async () => { hits.value = await $fetch<Hit[]>('/api/suggest', { query: { q: v } }).catch(() => []) }, 180)
})
const go = (): void => {
  if (!q.value.trim()) return
  open.value = false
  navigateTo({ path: '/san-pham', query: { q: q.value.trim() } })
}
const onDoc = (e: MouseEvent): void => { if (!(e.target as Element).closest('.search')) open.value = false }
onMounted(() => document.addEventListener('click', onDoc))
onBeforeUnmount(() => document.removeEventListener('click', onDoc))
</script>

<template>
  <div class="search" role="search">
    <Ico name="search" />
    <input v-model="q" name="q" type="search" placeholder="Tìm tên hoặc mã hàng, vd. 538.01.111" autocomplete="off" aria-label="Tìm sản phẩm" @keydown.enter="go">
    <div v-if="open" class="sugg">
      <template v-if="hits.length">
        <NuxtLink v-for="p in hits" :key="p.slug" :to="`/san-pham/${p.slug}`" @click="open = false">
          <img :src="p.images[0]" alt=""><span>{{ p.name }}<small>{{ p.brand }} · Mã {{ p.code }}</small></span>
        </NuxtLink>
      </template>
      <div v-else class="none">Không thấy "{{ q }}". Thử mã hàng không dấu chấm, vd. 53801111.</div>
    </div>
  </div>
</template>
