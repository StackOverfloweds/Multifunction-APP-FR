<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import '@fontsource-variable/bricolage-grotesque'
import { apiFetch } from '@/api/rest'
import { useAuthStore } from '@/stores/auth'
import { bidang, deskripsi, nama, peran } from '@/data/profil'
import { moving, vMuncul } from '@/composables/useMotion'
import NetworkField from '@/components/home/NetworkField.vue'
import ProjectCard from '@/components/home/ProjectCard.vue'
import ProjectDialog from '@/components/home/ProjectDialog.vue'
import ToolWall from '@/components/home/ToolWall.vue'
import ActivityMap from '@/components/home/ActivityMap.vue'
import HomeFooter from '@/components/home/HomeFooter.vue'

/** Halaman depan, terbuka tanpa login. Proyek dan aktivitas mengikuti GitHub (PortfolioController di backend). */
const auth = useAuthStore()
const state = ref('loading') // loading | ready | error
const profile = ref(null)
const activity = ref(null)
const projects = ref([])
const name = computed(() => profile.value?.name ?? nama)

async function load() {
  state.value = 'loading'
  try {
    let response
    for (let i = 0; i < 4; i++) {
      response = await apiFetch('/portfolio')
      if (response.status === 503) await new Promise((r) => setTimeout(r, 1500)) // sedang diambil dari GitHub
      else if (response.status !== 401) break // 401: sesi lama baru saja dibersihkan, ulangi sebagai pengunjung
    }
    if (!response.ok) throw new Error()
    const data = await response.json()
    profile.value = data.profile
    activity.value = data.activity ?? null
    // Yang sudah berisi kode lebih dulu; selebihnya mengikuti urutan bintang di GitHub.
    projects.value = data.projects
      .map((p) => ({
        ...p,
        title: p.name.replace(/[-_]+/g, ' ').replace(/(^| )[a-z]/g, (c) => c.toUpperCase()).replace(/\bApi\b/, 'API'),
        description: p.description || deskripsi[p.name] || '',
        color: p.languages[0]?.color ?? '#bb9af7',
        year: new Date(p.created_at).getFullYear(),
      }))
      .sort((a, b) => Boolean(b.languages.length) - Boolean(a.languages.length))
    state.value = 'ready'
  } catch {
    state.value = 'error'
  }
}

// ---------- proyek ----------
const language = ref('')
const languages = computed(() => [...new Set(projects.value.map((p) => p.languages[0]?.name).filter(Boolean))])
const matching = computed(() => projects.value.filter((p) => !language.value || p.languages[0]?.name === language.value))
const FIRST = 10 // dua susunan penuh; sisanya dibuka lewat tombol
const all = ref(false)
const shown = computed(() => (all.value ? matching.value : matching.value.slice(0, FIRST)))
const opened = ref(-1)
/** Lebar kartu dalam enam kolom; setiap baris selalu penuh berapa pun jumlah proyeknya. */
function spans(n) {
  const rows = [[], [6], [3, 3], [2, 2, 2], [4, 2, 2, 4], [4, 2, 2, 2, 2], [4, 2, 2, 4, 3, 3]]
  return n < rows.length ? rows[n] : [...rows[5], ...spans(n - 5)]
}
const layout = computed(() => spans(shown.value.length))
const SPAN = { 2: 'lg:col-span-2', 3: 'lg:col-span-3', 4: 'lg:col-span-4', 6: 'lg:col-span-6' }

// ---------- pembuka ----------
const role = ref(0)
let timer = 0
watch(moving, (on) => {
  clearInterval(timer)
  if (on) timer = setInterval(() => (role.value = (role.value + 1) % peran.length), 3200)
}, { immediate: true })

const open = ref(0) // bidang yang sedang dibuka
onMounted(() => {
  document.documentElement.classList.add('gulir-halus')
  load()
})
onBeforeUnmount(() => {
  clearInterval(timer)
  document.documentElement.classList.remove('gulir-halus')
})
const heading = 'text-balance text-3xl font-bold tracking-tight text-white sm:text-5xl'
const wrap = 'mx-auto max-w-6xl px-5 sm:px-8'
</script>

<template>
  <div id="atas" class="beranda" :class="{ diam: !moving }">
    <header class="sticky top-0 z-20 border-b border-[#2f3549]/70 bg-[#16161e]/90 backdrop-blur">
      <div class="flex items-center justify-between gap-4 py-3" :class="wrap">
        <a href="#atas" class="flex items-center gap-3 text-lg font-bold text-white">
          <img v-if="profile" :src="profile.avatar" alt="" width="36" height="36" class="size-9 rounded-full" />{{ name }}
        </a>
        <nav class="flex items-center gap-7 text-sm font-medium text-[#c0caf5]" aria-label="Utama">
          <a href="#proyek" class="menu">Proyek</a>
          <a href="#keahlian" class="menu">Keahlian</a>
          <a v-if="activity" href="#aktivitas" class="menu">Aktivitas</a>
          <a href="#kontak" class="menu">Kontak</a>
          <router-link :to="auth.isAuthenticated ? '/dashboard' : '/login'" class="rounded-full border border-[#3b4261] px-5 py-2.5 font-semibold text-white transition hover:border-[#7aa2f7] hover:bg-[#24283b]">
            {{ auth.isAuthenticated ? 'Buka dashboard' : 'Masuk' }}
          </router-link>
        </nav>
      </div>
    </header>

    <main>
      <section class="relative overflow-hidden lg:min-h-[min(46rem,calc(100svh-4.5rem))]">
        <NetworkField class="jaringan" />
        <div class="relative flex w-full flex-col justify-center pb-6 pt-14 sm:pt-20 lg:pointer-events-none lg:min-h-[inherit] lg:py-16" :class="wrap">
          <h1 class="text-balance text-5xl font-extrabold leading-[1.02] tracking-tight text-white sm:text-7xl lg:max-w-[9em] lg:text-8xl">Halo, saya {{ name }}.</h1>
          <p class="sr-only">{{ peran.join('. ') }}.</p>
          <p class="relative mt-6 h-[1.4em] text-xl font-semibold text-[#ff9e64] sm:text-3xl" aria-hidden="true">
            <Transition name="peran"><span :key="role" class="absolute inset-x-0 top-0 whitespace-nowrap">{{ peran[role] }}</span></Transition>
          </p>
          <p class="mt-5 max-w-md text-lg leading-relaxed text-[#c0caf5]">Saya membangun aplikasi dari database sampai tampilan, lalu menjalankannya di server sendiri.</p>
          <p class="pointer-events-auto mt-8 flex flex-wrap gap-3">
            <a href="#proyek" class="rounded-full bg-[#7aa2f7] px-6 py-3.5 font-semibold text-[#16161e] transition hover:bg-[#9dbbff]">Lihat proyek</a>
            <a href="#kontak" class="rounded-full border border-[#565f89] bg-[#16161e]/70 px-6 py-3.5 font-semibold text-white transition hover:border-[#7aa2f7]">Hubungi saya</a>
          </p>
        </div>
        <button type="button" class="absolute bottom-4 right-5 z-10 rounded-full border border-[#3b4261] bg-[#16161e]/80 px-4 py-2 text-sm text-[#c0caf5] transition hover:border-[#7aa2f7] sm:right-8" @click="moving = !moving">{{ moving ? 'Jeda animasi' : 'Jalankan animasi' }}</button>
      </section>

      <section id="proyek" class="scroll-mt-20 pt-20 sm:pt-28" :class="wrap">
        <div v-muncul class="flex flex-wrap items-end justify-between gap-6">
          <h2 :class="heading">Proyek pilihan</h2>
          <div v-if="languages.length > 1" class="flex flex-wrap gap-2" role="group" aria-label="Saring proyek menurut bahasa">
            <button v-for="l in ['', ...languages]" :key="l" type="button" class="saring" :aria-pressed="language === l" @click="language = l">{{ l || 'Semua' }}</button>
          </div>
        </div>
        <div v-if="state === 'loading'" class="mt-10 grid gap-5 lg:grid-cols-6" role="status">
          <span class="sr-only">Memuat proyek…</span>
          <span v-for="(s, i) in spans(5)" :key="i" class="h-96 animate-pulse rounded-[1.25rem] bg-[#1a1b26]" :class="SPAN[s]"></span>
        </div>
        <div v-else-if="state === 'error'" class="mt-10 text-[#c0caf5]" role="alert">
          <p>Daftar proyek tidak bisa dimuat.</p>
          <button type="button" class="saring mt-4" @click="load">Coba lagi</button>
        </div>
        <p v-else-if="!projects.length" class="mt-10 text-[#a9b1d6]">Belum ada proyek yang ditampilkan.</p>
        <TransitionGroup v-else tag="ul" name="susun" class="relative mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-6">
          <li v-for="(p, i) in shown" :key="p.name + p.created_at" :class="[SPAN[layout[i]], { 'sm:col-span-2': i === 0 && shown.length % 2 }]">
            <div v-muncul="(i % 5) * 70" class="h-full"><ProjectCard :project="p" :wide="layout[i] > 2" @open="opened = i" /></div>
          </li>
        </TransitionGroup>
        <p v-if="matching.length > FIRST" class="mt-8 text-center">
          <button type="button" class="saring" :aria-expanded="all" @click="all = !all">{{ all ? 'Tampilkan lebih sedikit' : `Tampilkan semua ${matching.length} proyek` }}</button>
        </p>
        <ProjectDialog v-model="opened" :projects="shown" />
      </section>

      <section class="pt-28 sm:pt-36" :class="wrap">
        <h2 v-muncul :class="heading">Yang saya kerjakan</h2>
        <ul v-muncul class="mt-10 border-t border-[#2f3549]">
          <li v-for="(b, i) in bidang" :key="b.judul" class="bidang border-b border-[#2f3549]" :class="{ buka: open === i }">
            <h3>
              <button type="button" class="flex w-full items-center justify-between gap-6 py-6 text-left text-2xl font-bold tracking-tight transition-colors sm:text-4xl" :class="open === i ? 'text-[#ff9e64]' : 'text-[#a9b1d6] hover:text-white'" :aria-expanded="open === i" :aria-controls="`bidang-${i}`" @click="open = open === i ? -1 : i">
                {{ b.judul }}
                <svg class="tanda size-7 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
              </button>
            </h3>
            <div :id="`bidang-${i}`" class="laci" :inert="open !== i">
              <div class="overflow-hidden">
                <div class="flex flex-col gap-6 pb-8 sm:flex-row sm:items-center sm:justify-between">
                  <p class="max-w-xl text-lg leading-relaxed text-[#c0caf5]">{{ b.isi }}</p>
                  <ul class="flex gap-5">
                    <li v-for="(t, j) in b.alat" :key="t.name" class="ikon" :style="{ color: t.color, transitionDelay: `${open === i ? 120 + j * 60 : 0}ms` }"><svg viewBox="0 0 24 24" class="size-8 sm:size-9" fill="currentColor" role="img" :aria-label="t.name"><title>{{ t.name }}</title><path :d="t.path" /></svg></li>
                  </ul>
                </div>
              </div>
            </div>
          </li>
        </ul>
      </section>

      <section id="keahlian" class="scroll-mt-20 pt-28 sm:pt-36" :class="wrap">
        <h2 v-muncul class="mb-8" :class="heading">Bahasa dan alat</h2>
        <div v-muncul><ToolWall /></div>
      </section>

      <section v-if="activity" id="aktivitas" class="scroll-mt-20 pt-28 sm:pt-36" :class="wrap">
        <h2 v-muncul class="mb-10" :class="heading">Aktivitas di GitHub</h2>
        <div v-muncul><ActivityMap :activity="activity" :profile="profile" /></div>
      </section>
    </main>

    <HomeFooter :avatar="profile?.avatar" :name="name" />
  </div>
</template>

<style>
/* Warna mengikuti profil GitHub (Tokyo Night). Berlaku hanya di halaman depan. */
.gulir-halus { scroll-behavior: smooth; }
.beranda { min-height: 100%; overflow-x: clip; background: #16161e; color: #c0caf5; font-family: 'Bricolage Grotesque Variable', ui-sans-serif, system-ui, sans-serif; }
.beranda :is(a, button, [tabindex]):focus-visible { outline: 3px solid #7dcfff; outline-offset: 3px; }
.beranda footer :is(a, button):focus-visible { outline-color: #16161e; }
.beranda .saring { min-height: 2.75rem; border: 1px solid #3b4261; border-radius: 99px; padding: 0.5rem 1.1rem; font-size: 0.875rem; font-weight: 600; color: #c0caf5; transition: background 0.2s, color 0.2s, border-color 0.2s; }
.beranda .saring:hover { border-color: #7aa2f7; color: #fff; }
.beranda .saring[aria-pressed='true'] { border-color: #c0caf5; background: #c0caf5; color: #16161e; }
.beranda .menu { position: relative; display: none; padding: 0.5rem 0; }
.beranda .menu::after { content: ''; position: absolute; inset: auto 0 0.25rem; height: 2px; background: #ff9e64; transform: scaleX(0); transform-origin: left; transition: transform 0.25s; }
.beranda .menu:hover::after { transform: none; }
@media (min-width: 48rem) { .beranda .menu { display: block; } }

/* HP: jaringan di bawah teks. Layar lebar: di belakang, memudar ke arah teks. */
.beranda .jaringan { position: relative; height: 19rem; margin-bottom: 3.5rem; }
.beranda section:has(> .jaringan) { display: flex; flex-direction: column-reverse; }
@media (min-width: 64rem) {
  .beranda section:has(> .jaringan) { display: block; }
  .beranda .jaringan { position: absolute; inset: 0 0 0 38%; height: auto; margin: 0; mask-image: linear-gradient(to right, transparent, #000 26%); }
}

.beranda .muncul { opacity: 0; transform: translateY(28px); }
.beranda .muncul.tampak { opacity: 1; transform: none; transition: opacity 0.7s var(--jeda), transform 0.7s var(--jeda) cubic-bezier(0.2, 0.8, 0.2, 1); }

.peran-enter-active, .peran-leave-active { transition: opacity 0.45s, transform 0.45s cubic-bezier(0.2, 0.8, 0.2, 1); }
.peran-enter-from { opacity: 0; transform: translateY(0.7em); }
.peran-leave-to { opacity: 0; transform: translateY(-0.7em); }
.susun-move, .susun-enter-active { transition: transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1), opacity 0.4s; }
.susun-enter-from { opacity: 0; transform: scale(0.94); }
.susun-leave-active { position: absolute; visibility: hidden; }

.bidang .laci { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 0.4s cubic-bezier(0.2, 0.8, 0.2, 1); }
.bidang.buka .laci { grid-template-rows: 1fr; }
.bidang .tanda { transition: transform 0.4s; }
.bidang.buka .tanda { transform: rotate(45deg); }
.bidang .ikon { opacity: 0; transform: translateY(14px) scale(0.7); transition: opacity 0.35s, transform 0.35s cubic-bezier(0.2, 0.9, 0.3, 1.4); }
.bidang.buka .ikon { opacity: 1; transform: none; }

.diam * { animation-play-state: paused !important; }
@media (prefers-reduced-motion: reduce) {
  .gulir-halus { scroll-behavior: auto; }
  .beranda *, .beranda *::after { transition-duration: 0.01ms !important; animation: none !important; }
}
</style>
