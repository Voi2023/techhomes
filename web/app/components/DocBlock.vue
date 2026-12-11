<script setup lang="ts">
/* Một khối nội dung [loại, giá trị] — cùng markup với block() của prototype.
   mk(): escape trước rồi mới bọc ⟦…⟧ thành <mark> (vàng) / ⟦Đề xuất …⟧ thành <mark class="prop"> (xanh), nên v-html an toàn. */
const props = defineProps<{ b: Block }>()
const kind = computed(() => props.b[0])
const val = computed(() => props.b[1])

const esc = (s: unknown): string => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)
const mk = (s: unknown): string => esc(s)
  .replace(/⟦((?:Đề xuất|đề xuất)[^⟧]*)⟧/g, '<mark class="prop">$1</mark>')
  .replace(/⟦([^⟧]*)⟧/g, '<mark>$1</mark>')

const str = computed(() => String(val.value ?? ''))
const list = computed(() => val.value as string[])
const pairs = computed(() => val.value as [string, string][])
const cols = computed(() => val.value as [string, string[]][])
const cards = computed(() => val.value as [string, string[], string?][])
const rows = computed(() => val.value as string[][])
const maps = (q: string): string => `https://maps.google.com/?q=${encodeURIComponent(q)}`
</script>

<!-- eslint-disable vue/no-v-html -- mọi chuỗi qua mk() đã escape trước khi thêm <mark> -->
<template>
  <p v-if="['lead', 'note', 'warn', 'quote'].includes(kind)" :class="kind" v-html="mk(str)" />
  <h3 v-else-if="kind === 'h'" v-html="mk(str)" />
  <p v-else-if="kind === 'p'" v-html="mk(str)" />
  <ul v-else-if="kind === 'ul'"><li v-for="(x, i) in list" :key="i" v-html="mk(x)" /></ul>
  <ol v-else-if="kind === 'ol'"><li v-for="(x, i) in list" :key="i" v-html="mk(x)" /></ol>
  <div v-else-if="kind === 'logos'" class="logos"><span v-for="(x, i) in list" :key="i">{{ x }}</span></div>
  <div v-else-if="kind === 'stats'" class="stats"><div v-for="([a, c], i) in pairs" :key="i"><b class="num" v-html="mk(a)" /><span v-html="mk(c)" /></div></div>
  <div v-else-if="kind === 'cols'" class="cols"><div v-for="([h, it], i) in cols" :key="i"><b>{{ h }}</b><ul><li v-for="(x, j) in it" :key="j" v-html="mk(x)" /></ul></div></div>
  <div v-else-if="kind === 'cards'" class="cards">
    <div v-for="([h, it, btn], i) in cards" :key="i">
      <b v-html="mk(h)" /><p v-for="(x, j) in it" :key="j" v-html="mk(x)" />
      <p v-if="btn"><a class="btn ghost sm" target="_blank" rel="noopener" :href="maps(it[0] ?? '')">{{ btn }}</a></p>
    </div>
  </div>
  <ol v-else-if="kind === 'steps'" class="steps"><li v-for="([h, d], i) in pairs" :key="i"><b v-html="mk(h)" /><span v-html="mk(d)" /></li></ol>
  <div v-else-if="kind === 'timeline'" class="tl"><div v-for="([a, c], i) in pairs" :key="i"><b>{{ a }}</b><span>{{ c }}</span></div></div>
  <div v-else-if="kind === 'table'" class="tw"><table>
    <thead v-if="rows[0]?.some(x => x)"><tr><th v-for="(x, i) in rows[0]" :key="i" v-html="mk(x)" /></tr></thead>
    <tbody><tr v-for="(r, i) in rows.slice(1)" :key="i"><td v-for="(x, j) in r" :key="j" v-html="mk(x)" /></tr></tbody>
  </table></div>
</template>
