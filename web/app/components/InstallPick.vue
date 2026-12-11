<script setup lang="ts">
// Chọn thiết bị cần lắp + ngày + buổi. Dùng ở trang đặt hàng và trang đơn (đặt lịch sau).
export interface InstallItem { id: number; name: string; qty: number; type: string; category: string }
const props = defineProps<{ items: InstallItem[]; dateErr?: boolean }>()
const ids = defineModel<number[]>('ids', { required: true })
const date = defineModel<string>('date', { required: true })
const slot = defineModel<string>('slot', { required: true })
const can = computed(() => props.items.filter(i => installFee(i) > 0))
const tomorrow = computed(() => { const d = new Date(Date.now() + 86_400_000); return d.toISOString().slice(0, 10) })
const toggle = (id: number, on: boolean): void => { ids.value = on ? [...ids.value, id] : ids.value.filter(x => x !== id) }
</script>

<template>
  <div>
    <label v-for="i in can" :key="i.id" class="chk"><input type="checkbox" :checked="ids.includes(i.id)" @change="toggle(i.id, ($event.target as HTMLInputElement).checked)"> <span>{{ i.name }} × {{ i.qty }} · <span class="num">{{ money(installFee(i) * i.qty) }}</span></span></label>
    <slot />
    <div class="f2">
      <div class="field"><label for="iDate">Ngày mong muốn</label><input id="iDate" v-model="date" type="date" :min="tomorrow" :aria-invalid="dateErr"><span v-if="dateErr" class="err">Chọn từ ngày mai trở đi.</span></div>
      <div class="field"><label for="iSlot">Buổi</label><select id="iSlot" v-model="slot"><option>Sáng 8:00 – 12:00</option><option>Chiều 13:00 – 17:00</option></select></div>
    </div>
    <p class="hint">Phí theo biểu phí lắp đặt. Điều phối gọi chốt giờ trước 1 ngày; phát sinh như khoét đá, đi ống báo giá trước khi làm.</p>
  </div>
</template>
