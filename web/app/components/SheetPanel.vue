<script setup lang="ts">
const props = defineProps<{ open: boolean; title: string }>()
const emit = defineEmits<{ close: [] }>()
const closeBtn = ref<HTMLButtonElement>()
const titleId = useId()
let lastFocus: Element | null = null
const onKey = (e: KeyboardEvent): void => { if (e.key === 'Escape' && props.open) emit('close') }
watch(() => props.open, async o => {
  if (o) { lastFocus = document.activeElement; await nextTick(); closeBtn.value?.focus() } else (lastFocus as HTMLElement | null)?.focus?.()
})
onMounted(() => document.addEventListener('keydown', onKey))
onBeforeUnmount(() => document.removeEventListener('keydown', onKey))
</script>

<template>
  <div class="scrim" :class="{ on: open }" @click="emit('close')" />
  <aside class="sheet" :class="{ on: open }" role="dialog" aria-modal="true" :aria-labelledby="titleId" :inert="!open">
    <div class="sh-h"><h2 :id="titleId">{{ title }}</h2><button ref="closeBtn" class="x" aria-label="Đóng" @click="emit('close')"><Ico name="x" /></button></div>
    <div class="sh-b"><slot /></div>
    <div class="sh-f"><slot name="foot" /></div>
  </aside>
</template>
