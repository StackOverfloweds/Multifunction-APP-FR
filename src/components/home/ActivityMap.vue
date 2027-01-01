<script setup>
import { computed, nextTick, onMounted, ref } from 'vue'

/** Kalender kontribusi GitHub: satu kotak per hari, satu kolom per minggu. */
const props = defineProps({ activity: { type: Object, required: true }, profile: { type: Object, default: null } })
const RAMP = ['#24283b', '#2f4377', '#4669b5', '#7aa2f7', '#c4d6ff']
const number = new Intl.NumberFormat('id')
const start = Date.parse(`${props.activity.from}T00:00:00Z`)
const dayText = (ms, options) => new Date(ms).toLocaleDateString('id-ID', { timeZone: 'UTC', ...options })

const cells = computed(() => {
  const sorted = props.activity.days.filter(Boolean).sort((a, b) => a - b)
  const cut = [0.25, 0.5, 0.75].map((q) => sorted[Math.floor(q * (sorted.length - 1))] ?? 0)
  const first = new Date(start).getUTCDay()
  return props.activity.days.map((count, i) => ({
    count, ms: start + i * 86400000, x: Math.floor((i + first) / 7), y: (i + first) % 7,
    level: count ? 1 + cut.filter((c) => count > c).length : 0,
  }))
})
const weeks = computed(() => cells.value.at(-1).x + 1)
const months = computed(() => {
  const marks = cells.value.filter((c) => new Date(c.ms).getUTCDate() === 1)
  return marks.filter((c) => c.x < weeks.value - 2).map((c) => ({ x: c.x, text: dayText(c.ms, { month: 'short' }) }))
})
const top = computed(() => cells.value.reduce((a, b) => (b.count > a.count ? b : a)))
const active = computed(() => cells.value.filter((c) => c.count).length)
const picked = ref(null)
const long = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }
const pick = (e) => { const i = e.target.dataset?.i; if (i !== undefined) picked.value = cells.value[i] }

const scroller = ref(null)
onMounted(async () => { await nextTick(); scroller.value.scrollLeft = scroller.value.scrollWidth }) // yang terbaru di kanan
</script>

<template>
  <div class="grid gap-10 lg:grid-cols-[18rem_1fr] lg:items-center">
    <div>
      <p class="text-6xl font-bold tabular-nums tracking-tight text-white sm:text-7xl">{{ number.format(activity.total) }}</p>
      <p class="mt-2 text-lg text-[#c0caf5]">kontribusi dalam setahun terakhir</p>
      <p class="mt-4 leading-relaxed text-[#a9b1d6]">
        Aktif di {{ number.format(active) }} hari. Paling sibuk {{ dayText(top.ms, { day: 'numeric', month: 'long', year: 'numeric' }) }} dengan {{ number.format(top.count) }} kontribusi.<template v-if="profile?.public_repos"> Ada {{ profile.public_repos }} repositori publik sejak {{ new Date(profile.since).getFullYear() }}.</template>
      </p>
    </div>
    <div class="min-w-0">
      <div ref="scroller" class="overflow-x-auto pb-2" tabindex="0" role="group" aria-label="Kalender kontribusi, bisa digeser">
        <svg :viewBox="`0 0 ${weeks * 14} 118`" class="w-full min-w-[46rem]" role="img" :aria-label="`${activity.total} kontribusi GitHub dalam setahun terakhir`" @pointerover="pick" @click="pick" @pointerleave="picked = null">
          <text v-for="m in months" :key="m.x" :x="m.x * 14" y="10" font-size="10" fill="#a9b1d6">{{ m.text }}</text>
          <rect
            v-for="(c, i) in cells" :key="i" v-memo="[c, picked === c]" :data-i="i" class="hari" :class="{ dipilih: picked === c }"
            :x="c.x * 14 + 1" :y="c.y * 14 + 19" width="12" height="12" rx="3" :fill="RAMP[c.level]" :style="{ '--tunda': `${(c.x + c.y) * 14}ms` }"
          />
        </svg>
      </div>
      <div class="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm text-[#a9b1d6]">
        <p>{{ picked ? `${dayText(picked.ms, long)}: ${picked.count ? `${number.format(picked.count)} kontribusi` : 'tidak ada kontribusi'}` : 'Arahkan kursor atau ketuk satu hari untuk melihat jumlahnya.' }}</p>
        <p class="flex items-center gap-1.5">Sedikit <span v-for="c in RAMP" :key="c" class="size-3 rounded-[3px]" :style="{ background: c }" aria-hidden="true"></span> Banyak</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.hari { transform-box: fill-box; transform-origin: center; transition: transform 0.15s; }
.dipilih { stroke: #ff9e64; stroke-width: 2; transform: scale(1.25); }
</style>

<style>
/* Kotak terisi bergelombang saat bagian ini pertama kali terlihat (v-muncul pada pembungkusnya). */
.muncul .hari { opacity: 0; }
.muncul.tampak .hari { opacity: 1; animation: isi-hari 0.5s var(--tunda) cubic-bezier(0.2, 0.9, 0.3, 1.3) backwards; }
@keyframes isi-hari { from { opacity: 0; transform: scale(0.2); } }
</style>
