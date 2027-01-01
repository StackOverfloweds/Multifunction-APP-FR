<script setup>
import { ref } from 'vue'
import { calm } from '@/composables/useMotion'
import ProjectArt from './ProjectArt.vue'
import LanguageBar from './LanguageBar.vue'

defineProps({ project: { type: Object, required: true }, wide: Boolean })
defineEmits(['open'])

const card = ref(null)
/** Kartu miring dan cahayanya mengikuti kursor. Sentuhan jari tidak memiringkan agar gulir tetap nyaman. */
function tilt(e) {
  if (e.pointerType === 'touch' || !card.value) return
  const r = card.value.getBoundingClientRect()
  const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height
  const s = card.value.style
  s.setProperty('--x', `${x * 100}%`)
  s.setProperty('--y', `${y * 100}%`)
  if (calm()) return
  s.setProperty('--ry', `${(x - 0.5) * 9}deg`)
  s.setProperty('--rx', `${(0.5 - y) * 9}deg`)
}
function rest() {
  if (!card.value) return // kartu baru saja tersaring
  card.value.style.setProperty('--rx', '0deg')
  card.value.style.setProperty('--ry', '0deg')
}
</script>

<template>
  <article ref="card" class="kartu group" :style="{ '--warna': project.color }" @pointermove="tilt" @pointerleave="rest">
    <div class="isi">
      <div class="gambar" :class="wide ? 'h-44 sm:h-56' : 'h-44'"><ProjectArt :name="project.name" :about="project.description" /></div>
      <div class="flex flex-1 flex-col p-5 sm:p-6">
        <h3 class="text-xl font-semibold leading-snug text-white" :class="{ 'sm:text-2xl': wide }">
          <!-- Tombol menutupi seluruh kartu, jadi klik di mana pun membuka rincian. -->
          <button type="button" class="tutup text-left [overflow-wrap:anywhere]" aria-haspopup="dialog" @click="$emit('open')">{{ project.title }}</button>
        </h3>
        <p v-if="project.private" class="mt-1 text-sm text-[#ff9e64]">Kode tertutup</p>
        <p v-if="project.description" class="mt-2 line-clamp-4 leading-relaxed text-[#a9b1d6]">{{ project.description }}</p>
        <div class="mt-auto pt-5">
          <LanguageBar v-if="project.languages.length" :languages="project.languages" />
          <p class="mt-4 flex items-center justify-between text-sm text-[#a9b1d6]">
            <span>{{ project.year }}</span>
            <span class="inline-flex items-center gap-1.5 font-medium text-white">Lihat rincian
              <svg class="size-4 transition-transform duration-300 group-hover:translate-x-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </span>
          </p>
        </div>
      </div>
    </div>
  </article>
</template>

<style scoped>
.kartu {
  --terang: color-mix(in oklab, var(--warna) 72%, white);
  position: relative; height: 100%; border-radius: 1.25rem; padding: 1px;
  background: radial-gradient(22rem circle at var(--x, 50%) var(--y, 0%), color-mix(in oklab, var(--terang) var(--nyala, 30%), #2f3549), #2f3549 70%);
  transform: perspective(900px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg));
  transition: transform 0.25s ease-out, box-shadow 0.3s;
}
.kartu:hover, .kartu:focus-within { --nyala: 100%; box-shadow: 0 24px 50px -24px color-mix(in srgb, var(--warna) 65%, black); }
.isi { position: relative; display: flex; height: 100%; flex-direction: column; overflow: hidden; border-radius: calc(1.25rem - 1px); background: #1a1b26; }
.isi::after {
  content: ''; position: absolute; inset: 0; pointer-events: none; opacity: 0; transition: opacity 0.3s;
  background: radial-gradient(18rem circle at var(--x, 50%) var(--y, 0%), color-mix(in srgb, var(--terang) 15%, transparent), transparent);
}
.kartu:hover .isi::after { opacity: 1; }
.gambar { color: var(--terang); background: color-mix(in oklab, var(--warna) 20%, #16161e); }
.tutup { outline: none; cursor: pointer; }
.tutup::after { content: ''; position: absolute; inset: 0; z-index: 1; border-radius: calc(1.25rem - 1px); }
.tutup:focus-visible::after { box-shadow: inset 0 0 0 3px #7dcfff; }
@media (prefers-reduced-motion: reduce) { .kartu { transition: none; } }
</style>
