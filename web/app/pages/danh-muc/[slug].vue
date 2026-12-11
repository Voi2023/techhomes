<script setup lang="ts">
const route = useRoute()
const { data: cat } = await useCatalog()
const category = computed(() => cat.value.categories.find(c => c.slug === route.params.slug))
if (!category.value) throw createError({ statusCode: 404, statusMessage: 'Không tìm thấy danh mục', fatal: true })
</script>

<template>
  <ProductListing :key="category!.slug" :category="category" />
</template>
