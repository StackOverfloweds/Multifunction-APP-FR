<script setup>
import { nextTick, ref, watch } from 'vue'
import ProjectArt from './ProjectArt.vue'
import LanguageBar from './LanguageBar.vue'

/** Rincian satu proyek. index = -1 berarti tertutup. Memakai <dialog> agar fokus dan tombol Esc ditangani peramban. */
const props = defineProps({ projects: { type: Array, required: true } })
const index = defineModel({ type: Number, default: -1 })
const dialog = ref(null)
const shown = ref(null)

watch(index, async (i) => {
  if (i < 0) return dialog.value?.close()
  shown.value = props.projects[i]
  await nextTick()
  if (!dialog.value.open) dialog.value.showModal()
})
const go = (by) => (index.value = (index.value + by + props.projects.length) % props.projects.length)
const date = (iso) => new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
const round = 'grid size-11 place-items-center rounded-full border border-[#3b4261] text-white transition hover:border-[#7aa2f7] hover:bg-[#24283b]'
</script>

<template>
  <dialog ref="dialog" class="rincian" aria-labelledby="judul-rincian" :style="{ '--warna': shown?.color }" @close="index = -1" @click.self="index = -1" @keydown.left="go(-1)" @keydown.right="go(1)">
    <div v-if="shown" class="flex max-h-[90dvh] flex-col">
      <div class="overflow-y-auto">
        <div class="gambar h-44 sm:h-60"><ProjectArt :key="shown.name" :name="shown.name" :about="shown.description" /></div>
        <div class="p-6 sm:p-8" aria-live="polite">
          <h2 id="judul-rincian" class="text-2xl font-bold leading-tight text-white [overflow-wrap:anywhere] sm:text-3xl">{{ shown.title }}</h2>
          <p class="mt-3 max-w-prose leading-relaxed text-[#c0caf5]">{{ shown.description || 'Belum ada deskripsi untuk proyek ini.' }}</p>
          <LanguageBar v-if="shown.languages.length" class="mt-6" :languages="shown.languages" detail />
          <dl class="mt-6 grid grid-cols-2 gap-4 border-t border-[#2f3549] pt-5 text-sm">
            <div><dt class="text-[#a9b1d6]">Dibuat</dt><dd class="mt-0.5 font-medium text-white">{{ date(shown.created_at) }}</dd></div>
            <div><dt class="text-[#a9b1d6]">Terakhir diperbarui</dt><dd class="mt-0.5 font-medium text-white">{{ date(shown.updated_at) }}</dd></div>
          </dl>
          <p v-if="shown.private" class="mt-5 text-sm text-[#ff9e64]">Kode proyek ini tertutup, jadi hanya ringkasannya yang ditampilkan.</p>
        </div>
      </div>
      <div class="flex flex-wrap items-center gap-3 border-t border-[#2f3549] bg-[#1a1b26] px-6 py-4 sm:px-8">
        <a v-if="shown.homepage" :href="shown.homepage" target="_blank" rel="noopener" class="rounded-full bg-[#7aa2f7] px-5 py-2.5 text-sm font-semibold text-[#16161e] transition hover:bg-[#9dbbff]">Buka aplikasi</a>
        <a v-if="shown.url" :href="shown.url" target="_blank" rel="noopener" class="rounded-full border border-[#3b4261] px-5 py-2.5 text-sm font-semibold text-white transition hover:border-[#7aa2f7]">Lihat kode</a>
        <div class="ml-auto flex gap-2">
          <template v-if="projects.length > 1">
            <button type="button" :class="round" aria-label="Proyek sebelumnya" @click="go(-1)"><svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg></button>
            <button type="button" :class="round" aria-label="Proyek berikutnya" @click="go(1)"><svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg></button>
          </template>
          <button type="button" :class="round" aria-label="Tutup" @click="index = -1"><svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
        </div>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.rincian {
  margin: auto; width: min(44rem, calc(100vw - 2rem)); overflow: hidden; border: 1px solid #3b4261; border-radius: 1.5rem; padding: 0; background: #1a1b26;
  color: #c0caf5; opacity: 0; transform: translateY(24px) scale(0.96);
  transition: opacity 0.25s, transform 0.35s cubic-bezier(0.2, 0.9, 0.3, 1.1), overlay 0.25s allow-discrete, display 0.25s allow-discrete;
}
.rincian[open] { opacity: 1; transform: none; }
@starting-style { .rincian[open] { opacity: 0; transform: translateY(24px) scale(0.96); } }
.rincian::backdrop { background: rgb(13 14 22 / 0.78); }
.gambar { color: color-mix(in oklab, var(--warna) 72%, white); background: color-mix(in oklab, var(--warna) 20%, #16161e); }
@media (prefers-reduced-motion: reduce) { .rincian { transition: none; } }
</style>
