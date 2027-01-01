<script setup>
import { computed, onMounted, ref } from 'vue'
import { apiFetch } from '@/api/rest'
import { useAuthStore } from '@/stores/auth'

/** Halaman depan, terbuka tanpa login. Isinya mengikuti GitHub (PortfolioController di backend). */
const auth = useAuthStore()
const state = ref('loading') // loading | ready | error
const profile = ref(null)
const projects = ref([])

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
    projects.value = data.projects
    state.value = 'ready'
  } catch {
    state.value = 'error'
  }
}
onMounted(load)

const yearOf = (iso) => new Date(iso).getFullYear()
const titleOf = (name) => name.replace(/[-_]+/g, ' ')
const monthOf = (iso) => new Date(iso).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })

// Backend mengirim yang terbaru lebih dulu.
const years = computed(() => {
  const groups = new Map()
  for (const p of projects.value) {
    const year = yearOf(p.created_at)
    groups.set(year, [...(groups.get(year) ?? []), p])
  }
  return [...groups].map(([year, items]) => ({ year, items }))
})
// Hanya bahasa utama tiap proyek (yang pertama dari GitHub); HTML atau Dockerfile sampingan tidak dihitung.
const languages = computed(() => {
  const names = new Set(projects.value.map((p) => p.languages[0]?.name).filter(Boolean))
  return new Intl.ListFormat('id').format(names)
})
const since = computed(() => Math.min(...projects.value.map((p) => yearOf(p.created_at))))

const focus = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400'
const link = `rounded font-medium text-indigo-300 underline-offset-4 hover:text-indigo-200 hover:underline ${focus}`
</script>

<template>
  <div class="min-h-screen bg-slate-950">
    <header class="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
      <p class="font-bold tracking-tight text-white">Multifunction APP</p>
      <router-link
        :to="auth.isAuthenticated ? '/dashboard' : '/login'"
        class="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
        :class="focus"
      >
        {{ auth.isAuthenticated ? 'Buka dashboard' : 'Masuk' }}
      </router-link>
    </header>

    <main class="mx-auto max-w-5xl px-5 pb-20 sm:px-8">
      <section class="border-b border-slate-800 pb-12 pt-10 sm:pb-16 sm:pt-16">
        <img v-if="profile" :src="profile.avatar" alt="" width="72" height="72" class="mb-6 size-18 rounded-full border border-slate-700" />
        <h1 class="max-w-2xl text-balance text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl sm:leading-tight">
          Aplikasi yang sudah dibuat{{ profile ? ` ${profile.name}` : '' }}
        </h1>
        <p v-if="projects.length" class="mt-5 max-w-xl text-lg leading-relaxed text-slate-300">
          {{ projects.length }} proyek pilihan sejak {{ since }}<template v-if="languages">, terutama dengan {{ languages }}</template>.
        </p>
        <p v-if="profile" class="mt-4"><a :href="profile.url" target="_blank" rel="noopener" :class="link">Lihat profil GitHub</a></p>
      </section>

      <p v-if="state === 'loading'" class="py-16 text-slate-400" role="status">Memuat proyek…</p>
      <div v-else-if="state === 'error'" class="py-16 text-slate-300" role="alert">
        <p>Daftar proyek tidak bisa dimuat.</p>
        <button type="button" class="mt-3" :class="link" @click="load">Coba lagi</button>
      </div>
      <p v-else-if="!projects.length" class="py-16 text-slate-400">Belum ada proyek yang ditampilkan.</p>

      <section v-for="group in years" v-else :key="group.year" class="grid gap-x-10 border-b border-slate-800 py-10 last:border-0 md:grid-cols-[7rem_1fr]">
        <h2 class="mb-6 text-2xl font-bold tabular-nums text-slate-400 md:sticky md:top-8 md:mb-0 md:self-start">{{ group.year }}</h2>
        <ul class="space-y-10">
          <li v-for="p in group.items" :key="p.name + p.created_at">
            <h3 class="flex flex-wrap items-center gap-x-3 gap-y-1 text-xl font-semibold text-white">
              <span class="break-words [overflow-wrap:anywhere]">{{ titleOf(p.name) }}</span>
              <span v-if="p.private" class="rounded-full border border-slate-700 px-2.5 py-0.5 text-xs font-medium text-slate-300">Kode tertutup</span>
            </h3>
            <p v-if="p.description" class="mt-2 max-w-2xl leading-relaxed text-slate-300">{{ p.description }}</p>
            <p class="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-400">
              <span v-for="l in p.languages" :key="l.name" class="inline-flex items-center gap-1.5">
                <span class="size-2.5 rounded-full ring-1 ring-white/20" :style="{ background: l.color ?? '#94a3b8' }" aria-hidden="true"></span>{{ l.name }}
              </span>
              <span>Terakhir diperbarui {{ monthOf(p.updated_at) }}</span>
            </p>
            <p v-if="p.url || p.homepage" class="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
              <a v-if="p.homepage" :href="p.homepage" target="_blank" rel="noopener" :class="link" :aria-label="`Buka aplikasi ${titleOf(p.name)}`">Buka aplikasi</a>
              <a v-if="p.url" :href="p.url" target="_blank" rel="noopener" :class="link" :aria-label="`Lihat kode ${titleOf(p.name)}`">Lihat kode</a>
            </p>
          </li>
        </ul>
      </section>
    </main>
  </div>
</template>
