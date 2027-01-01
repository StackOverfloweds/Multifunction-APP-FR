<script setup>
import { computed } from 'vue'
import { gambar } from '@/data/profil'

/** Gambar proyek: jenisnya dari isi proyek, bentuknya dari nama sehingga selalu sama untuk proyek yang sama. */
const props = defineProps({ name: { type: String, required: true }, about: { type: String, default: '' } })

const seed = computed(() => [...props.name].reduce((a, c) => Math.imul(a ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261))
const kind = computed(() => {
  const text = `${props.name} ${props.about}`.toLowerCase()
  return (gambar.find(([, words]) => words.test(text)) ?? gambar[seed.value % gambar.length])[0]
})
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
const candles = computed(() => {
  let y = 118
  return Array.from({ length: 15 }, (_, i) => {
    const next = Math.min(140, Math.max(34, y - 6 + (randoms.value[i] - 0.5) * 44)), c = { x: 34 + i * 23.5, y: Math.min(y, next), h: Math.max(4, Math.abs(next - y)), up: next < y, wick: 7 + randoms.value[i + 15] * 9 }
    y = next
    return c
  })
})
// Garis ketinggian: lingkaran yang sama, diperbesar bertahap dengan tepi yang tidak rata.
const contours = computed(() => Array.from({ length: 6 }, (_, k) => {
  const r = 14 + k * 17
  return `M${Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * 6.2832, w = 1 + 0.2 * Math.sin(a * 2 + randoms.value[0] * 6) + 0.11 * Math.sin(a * 3 + randoms.value[1] * 6 + k * 0.25)
    return `${(210 + Math.cos(a) * r * w * 1.7).toFixed(1)} ${(92 + Math.sin(a) * r * w).toFixed(1)}`
  }).join('L')}Z`
}))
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
    <g v-else-if="kind === 'grafik'" stroke="currentColor">
      <path v-for="i in 4" :key="`g${i}`" :d="`M20 ${i * 36}H380`" opacity=".13" />
      <g v-for="(c, i) in candles" :key="i" class="lilin" :style="{ transitionDelay: `${i * 22}ms` }">
        <path :d="`M${c.x + 6} ${c.y - c.wick}V${c.y + c.h + c.wick}`" stroke-width="1.5" />
        <rect :x="c.x" :y="c.y" width="12" :height="c.h" rx="2" :fill="c.up ? 'currentColor' : '#1a1b26'" stroke-width="1.5" />
      </g>
    </g>
    <g v-else-if="kind === 'peta'" fill="none" stroke="currentColor" stroke-linejoin="round">
      <path v-for="(d, i) in contours" :key="i" :d="d" :opacity="0.95 - i * 0.14" :fill="i ? 'none' : 'currentColor'" :fill-opacity="0.25" stroke-width="1.5" />
      <g class="pin"><path d="M210 92C196 74 192 66 192 57a18 18 0 0 1 36 0c0 9-4 17-18 35Z" fill="currentColor" stroke="#16161e" stroke-width="2" /><circle cx="210" cy="57" r="6.5" fill="#16161e" stroke="none" /></g>
    </g>
    <g v-else-if="kind === 'obrolan'" fill="currentColor">
      <g class="pesan1"><path d="M78 28h142a12 12 0 0 1 12 12v26a12 12 0 0 1-12 12H98L78 92V78a12 12 0 0 1-12-12V40a12 12 0 0 1 12-12Z" opacity=".32" /><rect x="84" y="44" width="104" height="5" rx="2.5" /><rect x="84" y="57" width="68" height="5" rx="2.5" opacity=".6" /></g>
      <g class="pesan2"><path d="M322 94H196a12 12 0 0 0-12 12v24a12 12 0 0 0 12 12h106l20 14v-14a12 12 0 0 0 12-12v-24a12 12 0 0 0-12-12Z" /><circle v-for="i in 3" :key="i" class="titik" :cx="234 + i * 14" cy="118" r="4" fill="#16161e" :style="{ animationDelay: `${i * 0.18}s` }" /></g>
    </g>
    <g v-else-if="kind === 'ponsel'" stroke="currentColor">
      <g class="hp kiri"><rect x="118" y="26" width="76" height="150" rx="12" fill="#1a1b26" stroke-width="1.5" stroke-opacity=".6" /><rect x="127" y="40" width="58" height="52" rx="5" fill="currentColor" stroke="none" opacity=".25" /><rect v-for="i in 3" :key="i" x="127" :y="88 + i * 14" :width="30 + i * 8" height="5" rx="2.5" fill="currentColor" stroke="none" opacity=".35" /></g>
      <g class="hp kanan"><rect x="196" y="14" width="86" height="172" rx="14" fill="#1a1b26" stroke-width="2" /><path d="M206 96Q220 78 239 96T272 96V160Q272 172 260 172H218Q206 172 206 160Z" fill="currentColor" stroke="none" opacity=".55" /><path d="M206 116Q224 100 239 116T272 116V160Q272 172 260 172H218Q206 172 206 160Z" fill="currentColor" stroke="none" /><circle cx="252" cy="54" r="10" fill="currentColor" stroke="none" /><path d="M230 24h18" stroke-width="3" stroke-linecap="round" /></g>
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
.lilin { transition: transform 0.45s cubic-bezier(0.2, 0.8, 0.2, 1.4); }
.pin { transform-box: fill-box; transition: transform 0.45s cubic-bezier(0.2, 0.8, 0.2, 1.5); }
.pesan1, .pesan2 { transition: transform 0.45s cubic-bezier(0.2, 0.8, 0.2, 1.3); }
.titik { animation: ketik 1.3s ease-in-out infinite; }
.kertas, .hp { transform-box: fill-box; transform-origin: 50% 100%; transition: transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1); }
:global(.kartu:hover .batang), :global(.kartu:focus-within .batang), :global(.rincian .batang) { transform: none; }
:global(.kartu:hover .lapisan), :global(.kartu:focus-within .lapisan) { transform: translateY(calc(var(--i) * -7px)); }
:global(.kartu:hover .kiri), :global(.kartu:focus-within .kiri) { transform: rotate(-9deg) translateX(-10px); }
:global(.kartu:hover .kanan), :global(.kartu:focus-within .kanan) { transform: rotate(5deg) translateX(8px); }
:global(.kartu:hover .lilin), :global(.kartu:focus-within .lilin) { transform: translateY(-7px); }
:global(.kartu:hover .pin), :global(.kartu:focus-within .pin) { transform: translateY(-9px) scale(1.15); }
:global(.kartu:hover .pesan1), :global(.kartu:focus-within .pesan1) { transform: translate(-8px, -5px); }
:global(.kartu:hover .pesan2), :global(.kartu:focus-within .pesan2) { transform: translate(8px, 4px); }
@keyframes ketik { 0%, 60%, 100% { transform: none; } 30% { transform: translateY(-5px); } }
@keyframes putar { to { transform: rotate(-360deg); } }
@keyframes kedip { 0% { opacity: 1; } 60%, 100% { opacity: 0.25; } }
@keyframes pesan { to { stroke-dashoffset: -100; } }
</style>
