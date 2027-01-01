<script setup>
import { ref } from 'vue'
import { alat } from '@/data/profil'
import { calm } from '@/composables/useMotion'

/** Dinding alat: memilih kategori meredupkan yang lain, dan ikon di dekat kursor ikut terangkat. */
const active = ref('')
const wall = ref(null)
const tools = alat.flatMap((k) => k.isi.map((t) => ({ ...t, kind: k.nama })))
let queued = 0
function glow(e) {
  if (e.pointerType === 'touch' || queued) return
  const { clientX, clientY } = e
  queued = requestAnimationFrame(() => {
    queued = 0
    for (const el of wall.value?.children ?? []) {
      const r = el.getBoundingClientRect()
      const d = Math.hypot(clientX - r.left - r.width / 2, clientY - r.top - r.height / 2)
      el.style.setProperty('--dekat', Math.max(0, 1 - d / 190).toFixed(3))
    }
  })
}
function rest() {
  cancelAnimationFrame(queued)
  queued = 0
  for (const el of wall.value?.children ?? []) el.style.setProperty('--dekat', 0)
}
</script>

<template>
  <div class="flex flex-wrap gap-2" role="group" aria-label="Saring alat menurut kategori">
    <button v-for="k in ['', ...alat.map((a) => a.nama)]" :key="k" type="button" class="saring" :aria-pressed="active === k" @click="active = k">{{ k || 'Semua' }}</button>
  </div>
  <ul ref="wall" class="mt-8 grid grid-cols-4 gap-2 sm:grid-cols-6 sm:gap-3 lg:grid-cols-9" :class="{ tenang: calm() }" @pointermove="glow" @pointerleave="rest">
    <li v-for="t in tools" :key="t.name" class="petak" :class="{ redup: active && active !== t.kind }" :style="{ '--warna': t.color }">
      <svg viewBox="0 0 24 24" class="size-7 sm:size-8" fill="currentColor" aria-hidden="true"><path :d="t.path" /></svg>
      <span class="mt-2.5 text-balance text-center text-xs leading-tight">{{ t.name }}</span>
    </li>
  </ul>
</template>

<style scoped>
.petak {
  --dekat: 0; display: flex; min-height: 6.25rem; flex-direction: column; align-items: center; justify-content: center; border-radius: 1rem; padding: 0.75rem 0.375rem;
  color: #c0caf5; border: 1px solid color-mix(in oklab, var(--warna) calc(var(--dekat) * 90%), #2a2e42);
  background: color-mix(in oklab, var(--warna) calc(var(--dekat) * 20%), #1a1b26);
  transform: translateY(calc(var(--dekat) * -8px)) scale(calc(1 + var(--dekat) * 0.07));
  transition: opacity 0.35s, filter 0.35s, transform 0.18s ease-out;
}
.petak svg { color: var(--warna); }
.redup { opacity: 0.22; filter: grayscale(1); }
.tenang .petak { transform: none; }
</style>
