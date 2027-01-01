<script setup>
import { nama, peran, tautan } from '@/data/profil'
defineProps({ avatar: { type: String, default: '' }, name: { type: String, default: nama } })
const focus = 'rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16161e]'
</script>

<template>
  <footer id="kontak" class="relative mt-28 scroll-mt-20 text-[#16161e] sm:mt-36">
    <div class="ombak" aria-hidden="true">
      <svg v-for="i in 2" :key="i" viewBox="0 0 2400 120" preserveAspectRatio="none" :class="`o${i}`"><path d="M0 60C200 0 400 0 600 60S1000 120 1200 60S1600 0 1800 60S2200 120 2400 60V120H0Z" /></svg>
    </div>
    <div class="dasar">
      <div class="mx-auto max-w-6xl px-5 pb-10 pt-8 sm:px-8">
        <div class="grid gap-12 lg:grid-cols-[1fr_auto] lg:gap-20">
          <div>
            <img v-if="avatar" :src="avatar" alt="" width="72" height="72" loading="lazy" class="mb-5 size-18 rounded-full border-2 border-[#16161e]" />
            <h2 class="text-5xl font-extrabold tracking-tight sm:text-7xl">{{ name }}</h2>
            <p class="mt-3 text-xl font-semibold">{{ peran[0] }}</p>
            <p class="mt-3 max-w-md leading-relaxed">Membangun aplikasi web, layanan, dan aplikasi Android, lalu menjalankannya di server sendiri.</p>
          </div>
          <nav class="grid grid-cols-2 gap-x-12 gap-y-8 sm:gap-x-16" aria-label="Tautan identitas">
            <div v-for="(links, title) in tautan" :key="title">
              <h3 class="text-lg font-bold">{{ title }}</h3>
              <ul class="mt-2">
                <li v-for="l in links" :key="l.url">
                  <a :href="l.url" target="_blank" rel="noopener me" class="group inline-flex items-center gap-2.5 py-2 font-medium underline-offset-4 hover:underline" :class="focus">
                    <svg viewBox="0 0 24 24" class="size-5 shrink-0 transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-125" fill="currentColor" aria-hidden="true"><path :d="l.path" /></svg>{{ l.name }}
                  </a>
                </li>
              </ul>
            </div>
          </nav>
        </div>
        <div class="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-[#16161e]/30 pt-6 text-sm font-medium">
          <p>© {{ new Date().getFullYear() }} {{ name }}. Jangan lupa kopi sebelum ngoding.</p>
          <a href="#atas" class="py-2 underline-offset-4 hover:underline" :class="focus">Kembali ke atas</a>
        </div>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.dasar { background: #7aa2f7; }
.ombak { position: relative; height: clamp(3rem, 8vw, 7rem); overflow: hidden; margin-bottom: -1px; }
.ombak svg { position: absolute; bottom: 0; left: 0; width: 200%; height: 100%; animation: geser 16s linear infinite; }
.o1 { fill: #bb9af7; opacity: 0.75; animation-duration: 11s !important; animation-direction: reverse !important; }
.o2 { fill: #7aa2f7; transform-origin: bottom; }
@keyframes geser { to { transform: translateX(-50%); } }
</style>
