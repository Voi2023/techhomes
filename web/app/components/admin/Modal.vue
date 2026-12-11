<script setup lang="ts">
// Hộp thoại quản trị: bấm nền hoặc Esc để đóng, focus vào hộp khi mở.
const props = defineProps<{ title?: string; wide?: boolean }>()
const emit = defineEmits<{ close: [] }>()
const box = ref<HTMLElement>()
const titleId = useId()
const onKey = (e: KeyboardEvent): void => { if (e.key === 'Escape') emit('close') }
onMounted(() => { document.addEventListener('keydown', onKey); box.value?.focus() })
onBeforeUnmount(() => document.removeEventListener('keydown', onKey))
</script>

<template>
  <div class="modal-overlay" style="display:flex" @click.self="emit('close')">
    <div ref="box" class="modal" :class="{ 'modal-lg': props.wide }" role="dialog" aria-modal="true" :aria-labelledby="title ? titleId : undefined" tabindex="-1" style="max-height:90vh;overflow:auto">
      <h3 v-if="title" :id="titleId">{{ title }}</h3>
      <slot />
    </div>
  </div>
</template>
