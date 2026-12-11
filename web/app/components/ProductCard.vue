<script setup lang="ts">
const props = defineProps<{ p: Product }>()
const off = computed(() => discountPct(props.p))
</script>

<template>
  <NuxtLink class="card" :to="`/san-pham/${p.slug}`">
    <div class="ph">
      <img :src="p.images[0]" :alt="p.name" loading="lazy">
      <img v-if="p.images[1]" class="alt" :src="p.images[1]" alt="" loading="lazy">
      <span v-if="off" class="badge">−{{ off }}%</span><span v-else-if="p.isNew" class="badge dark">Mới</span>
    </div>
    <div class="br">{{ p.brand }}</div><div class="nm">{{ p.name }}</div><div class="cd">Mã {{ p.code }}</div>
    <div class="pr"><b class="num">{{ money(p.price) }}</b><s v-if="p.oldPrice" class="num">{{ money(p.oldPrice) }}</s></div>
    <div v-if="p.price >= INS_MIN" class="ins">Trả góp 0% từ <span class="num">{{ money(minMonthly(p.price)) }}</span>/tháng</div>
  </NuxtLink>
</template>
