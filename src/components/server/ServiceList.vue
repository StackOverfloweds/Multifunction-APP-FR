<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { apiFetch } from '@/api/rest'

const EVERY = 15000
const STATES = {
  up: { label: 'Berjalan', dot: 'bg-emerald-400', text: 'text-emerald-300' },
  degraded: { label: 'Bermasalah', dot: 'bg-amber-400', text: 'text-amber-300' },
  down: { label: 'Mati', dot: 'bg-rose-500', text: 'text-rose-300' },
  off: { label: 'Tidak dipakai', dot: 'bg-slate-500', text: 'text-slate-400' },
}

const services = ref([])
const error = ref('')
let timer
let gone = false

async function load() {
  if (!document.hidden) {
    try {
      const response = await apiFetch('/services')
      if (!response.ok) throw new Error()
      services.value = (await response.json()).services
      error.value = ''
    } catch {
      // Daftar lama dibuang: status basi yang tampak "Berjalan" menyesatkan.
      services.value = []
      error.value = 'Keadaan layanan tidak bisa dibaca.'
    }
  }
  if (!gone) timer = setTimeout(load, EVERY)
}

onMounted(load)
onUnmounted(() => {
  gone = true
  clearTimeout(timer)
})
</script>

<template>
  <section class="rounded-2xl border border-slate-800 bg-slate-900/80 p-5" aria-labelledby="layanan">
    <h3 id="layanan" class="font-semibold text-white">Layanan</h3>
    <p v-if="error" class="mt-3 text-sm text-rose-300">{{ error }}</p>
    <p v-else-if="!services.length" class="mt-3 text-sm text-slate-400">Memeriksa layanan…</p>
    <ul v-else class="mt-2 divide-y divide-slate-800">
      <li v-for="s in services" :key="s.key" class="flex items-start justify-between gap-4 py-3">
        <div class="min-w-0">
          <p class="text-slate-100">{{ s.name }}</p>
          <p v-if="s.note" class="mt-0.5 text-sm text-slate-400">{{ s.note }}</p>
        </div>
        <p class="flex shrink-0 items-center gap-2 text-sm" :class="STATES[s.state]?.text">
          <span class="size-2.5 rounded-full" :class="STATES[s.state]?.dot" aria-hidden="true"></span>
          {{ STATES[s.state]?.label ?? s.state }}
        </p>
      </li>
    </ul>
  </section>
</template>
