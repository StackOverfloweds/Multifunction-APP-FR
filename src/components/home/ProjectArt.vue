<script setup>
import { computed } from 'vue'
import { pelengkap } from '@/data/profil'

/** Gambar proyek, dibentuk dari namanya sehingga selalu sama untuk proyek yang sama. */
const props = defineProps({ name: { type: String, required: true } })

const KINDS = ['radar', 'peringkat', 'jaringan', 'lapis', 'halaman']
const seed = computed(() => [...props.name].reduce((a, c) => Math.imul(a ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261))
const kind = computed(() => pelengkap[props.name]?.gambar ?? KINDS[seed.value % KINDS.length])
const randoms = computed(() => {
  let s = seed.value
  return Array.from({ length: 40 }, () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 2 ** 32))
})
const blips = computed(() => Array.from({ length: 6 }, (_, i) => {
  const angle = randoms.value[i] * 6.28, far = 22 + randoms.value[i + 6] * 62
  return { x: 200 + Math.cos(angle) * far * 1.5, y: 90 + Math.sin(angle) * far * 0.85, delay: (angle / 6.28) * 5 }
}))
const bars = computed(() => Array.from({ length: 6 }, (_, i) => 300 - i * 38 - randoms.value[i] * 22))
const mesh = computed(() => {
  const points = Array.from({ length: 11 }, (_, i) => ({ x: 34 + (i % 6) * 66 + randoms.value[i] * 26, y: (i < 6 ? 32 : 104) + randoms.value[i + 12] * 42 }))
  const links = points.flatMap((a, i) => points.slice(i + 1).filter((b) => Math.hypot(a.x - b.x, a.y - b.y) < 104).map((b) => ({ a, b })))
  return { points, links }
})
const lines = computed(() => Array.from({ length: 5 }, (_, i) => 60 + randoms.value[i] * 80))
</script>

<template>
  <svg viewBox="0 0 400 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true" class="art">
    <g v-if="kind === 'radar'" fill="none" stroke="currentColor">
      <ellipse v-for="r in 4" :key="r" cx="200" cy="90" :rx="r * 38" :ry="r * 21.5" :opacity="0.7 - r * 0.12" />
      <path d="M48 90H352M200 4V176" opacity=".22" />
      <g transform="translate(200 90) scale(1 .566)"><path class="sapu" d="M0 0L152 0A152 152 0 0 0 107 -107Z" fill="currentColor" stroke="none" opacity=".28" /></g>
      <circle v-for="(b, i) in blips" :key="i" class="kedip" :cx="b.x" :cy="b.y" r="4.5" fill="currentColor" stroke="none" :style="{ animationDelay: `${-b.delay}s` }" />
    </g>
    <g v-else-if="kind === 'peringkat'" fill="currentColor">
      <g v-for="(b, i) in bars" :key="i">
        <rect x="42" :y="20 + i * 25" width="316" height="13" rx="3" opacity=".1" />
        <rect class="batang" x="42" :y="20 + i * 25" :width="b" height="13" rx="3" :opacity="1 - i * 0.14" :style="{ transitionDelay: `${i * 45}ms` }" />
      </g>
    </g>
    <g v-else-if="kind === 'jaringan'" stroke="currentColor">
      <g v-for="(l, i) in mesh.links" :key="i">
        <path :d="`M${l.a.x} ${l.a.y}L${l.b.x} ${l.b.y}`" opacity=".3" />
        <path class="pesan" :d="`M${l.a.x} ${l.a.y}L${l.b.x} ${l.b.y}`" pathLength="100" stroke-width="3" stroke-linecap="round" :style="{ animationDelay: `${(i * 0.37) % 2.6}s` }" />
      </g>
      <circle v-for="(p, i) in mesh.points" :key="`p${i}`" :cx="p.x" :cy="p.y" :r="i % 3 ? 5 : 9" :fill="i % 3 ? 'currentColor' : '#1a1b26'" stroke-width="2" />
    </g>
    <g v-else-if="kind === 'lapis'" stroke="currentColor" stroke-linejoin="round">
      <g v-for="i in 4" :key="i" class="lapisan" :style="{ '--i': i - 2.5 }">
        <path :d="`M200 ${152 - i * 17}L318 ${116 - i * 17}L200 ${80 - i * 17}L82 ${116 - i * 17}Z`" transform="translate(0 14)" fill="#1a1b26" fill-opacity=".82" stroke-width="1.5" />
        <path :d="`M200 ${140 - i * 17}L278 ${116 - i * 17}L200 ${92 - i * 17}L122 ${116 - i * 17}Z`" transform="translate(0 14)" fill="currentColor" :opacity="i * 0.17" stroke="none" />
      </g>
    </g>
    <g v-else fill="currentColor">
      <g class="kertas kiri"><rect x="104" y="26" width="104" height="134" rx="6" fill="#1a1b26" stroke="currentColor" stroke-opacity=".5" /><rect v-for="(l, i) in lines" :key="i" x="118" :y="48 + i * 20" :width="l * 0.55" height="5" rx="2" opacity=".35" /></g>
      <g class="kertas kanan"><rect x="188" y="18" width="116" height="146" rx="6" fill="#1a1b26" stroke="currentColor" /><rect x="204" y="36" width="84" height="36" rx="3" opacity=".3" /><rect v-for="(l, i) in lines" :key="i" x="204" :y="86 + i * 14" :width="l * 0.6" height="5" rx="2" opacity=".75" /></g>
    </g>
  </svg>
</template>

<style scoped>
.art { display: block; width: 100%; height: 100%; }
.sapu { animation: putar 5s linear infinite; }
.kedip { animation: kedip 5s linear infinite; }
.pesan { stroke-dasharray: 7 200; stroke-dashoffset: 7; animation: pesan 2.6s linear infinite; }
.batang { transform-origin: 42px 0; transition: transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1); transform: scaleX(0.82); }
.lapisan { transition: transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1); }
.kertas { transform-box: fill-box; transform-origin: 50% 100%; transition: transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1); }
:global(.kartu:hover .batang), :global(.kartu:focus-within .batang), :global(.rincian .batang) { transform: none; }
:global(.kartu:hover .lapisan), :global(.kartu:focus-within .lapisan) { transform: translateY(calc(var(--i) * -7px)); }
:global(.kartu:hover .kiri), :global(.kartu:focus-within .kiri) { transform: rotate(-9deg) translateX(-10px); }
:global(.kartu:hover .kanan), :global(.kartu:focus-within .kanan) { transform: rotate(5deg) translateX(8px); }
@keyframes putar { to { transform: rotate(-360deg); } }
@keyframes kedip { 0% { opacity: 1; } 60%, 100% { opacity: 0.25; } }
@keyframes pesan { to { stroke-dashoffset: -100; } }
</style>
