<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { apiFetch } from '@/api/rest'
import AppLayout from '@/layouts/AppLayout.vue'
import ServiceList from '@/components/server/ServiceList.vue'
import AlertBanner from '@/components/ui/AlertBanner.vue'
import { formatBytes } from '@/composables/useChunkedUpload'

const EVERY = 5000
const KEEP = 60 // 5 menit terakhir

const data = ref(null)
const history = ref([])
const error = ref('')
let timer
let gone = false

async function load() {
  if (!document.hidden) {
    try {
      const response = await apiFetch('/server-metrics')
      if (!response.ok) throw new Error(`Server menjawab HTTP ${response.status}.`)
      data.value = await response.json()
      history.value = [...history.value, { cpu: data.value.cpu_percent, ram: percent(data.value.ram_used, data.value.ram_total) }].slice(-KEEP)
      error.value = ''
    } catch (e) {
      error.value = e instanceof TypeError ? 'Server tidak menjawab.' : e.message
    }
  }
  if (!gone) timer = setTimeout(load, EVERY)
}

const percent = (a, b) => (a == null || !b ? null : Math.round((1000 * a) / b) / 10)
const show = (n) => (n == null ? '-' : `${n.toLocaleString('id-ID')}%`)

const cards = computed(() => {
  const d = data.value
  if (!d) return []
  return [
    { label: 'CPU', value: d.cpu_percent, note: d.cpu_temp == null ? '' : `${d.cpu_temp.toLocaleString('id-ID')} °C`, key: 'cpu' },
    { label: 'RAM', value: percent(d.ram_used, d.ram_total), note: d.ram_total ? `${formatBytes(d.ram_used)} dari ${formatBytes(d.ram_total)}` : '', key: 'ram' },
    { label: 'Disk', value: percent(d.disk_used, d.disk_total), note: `${formatBytes(d.disk_used)} dari ${formatBytes(d.disk_total)}` },
  ]
})

const uptime = computed(() => {
  const s = data.value?.uptime_seconds
  return s == null ? '' : `${Math.floor(s / 86400)} hari ${Math.floor((s % 86400) / 3600)} jam`
})

const line = (key) => history.value.map((h, i) => `${(i / (KEEP - 1)) * 100},${40 - (h[key] ?? 0) * 0.4}`).join(' ')

onMounted(load)
onUnmounted(() => {
  gone = true
  clearTimeout(timer)
})
</script>

<template>
  <AppLayout>
    <template #header>
      <h2 class="text-xl font-semibold text-slate-100">Kondisi Server</h2>
      <p v-if="uptime" class="mt-1 text-sm text-slate-400">Menyala {{ uptime }}</p>
    </template>
    <div class="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">
      <AlertBanner v-if="error" variant="error">{{ error }}</AlertBanner>
      <p v-if="!data && !error" class="text-slate-400">Membaca kondisi server…</p>
      <div class="grid gap-4 md:grid-cols-3">
        <section v-for="c in cards" :key="c.label" class="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
          <h3 class="text-sm text-slate-400">{{ c.label }}</h3>
          <p class="mt-1 text-3xl font-bold tabular-nums text-white">{{ show(c.value) }}</p>
          <p class="mt-1 min-h-5 text-sm text-slate-400">{{ c.note }}</p>
          <svg v-if="c.key" viewBox="0 0 100 40" preserveAspectRatio="none" class="mt-4 h-16 w-full" role="img" :aria-label="`${c.label} 5 menit terakhir`">
            <path d="M0 40H100M0 0H100" stroke="#334155" stroke-width="1" vector-effect="non-scaling-stroke" />
            <polyline :points="line(c.key)" fill="none" stroke="#22d3ee" stroke-width="2" vector-effect="non-scaling-stroke" />
          </svg>
          <div v-else class="mt-4 h-2.5 overflow-hidden rounded-full bg-slate-800">
            <div class="h-full rounded-full" :class="c.value > 90 ? 'bg-rose-500' : 'bg-cyan-400'" :style="{ width: `${c.value ?? 0}%` }"></div>
          </div>
        </section>
      </div>
      <ServiceList />
      <p v-if="data" class="text-sm text-slate-500">Grafik memuat 5 menit terakhir, dari 0% sampai 100%.</p>
    </div>
  </AppLayout>
</template>
