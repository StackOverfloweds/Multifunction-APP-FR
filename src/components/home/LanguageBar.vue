<script setup>
import { computed } from 'vue'
/** Pita porsi bahasa. Sisa di luar empat bahasa terbesar dibiarkan kosong. */
const props = defineProps({ languages: { type: Array, required: true }, detail: Boolean })
const percent = (v) => new Intl.NumberFormat('id', { style: 'percent', maximumFractionDigits: v < 0.1 ? 1 : 0 }).format(v)
const known = computed(() => props.languages.some((l) => l.share))
</script>

<template>
  <div>
    <div v-if="known" class="flex h-1.5 gap-0.5 overflow-hidden rounded-full bg-[#2f3549]" aria-hidden="true">
      <span v-for="l in languages" :key="l.name" class="h-full" :style="{ width: `${l.share * 100}%`, background: l.color ?? '#a9b1d6' }"></span>
    </div>
    <ul class="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-[#a9b1d6]">
      <li v-for="l in languages" :key="l.name" class="inline-flex items-center gap-1.5">
        <span class="size-2.5 rounded-full ring-1 ring-white/25" :style="{ background: l.color ?? '#a9b1d6' }" aria-hidden="true"></span>{{ l.name }}<span v-if="detail && known" class="tabular-nums text-[#c0caf5]">{{ percent(l.share) }}</span>
      </li>
    </ul>
  </div>
</template>
