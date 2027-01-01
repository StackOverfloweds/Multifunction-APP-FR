<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { simpul } from '@/data/profil'
import { moving } from '@/composables/useMotion'

/**
 * Jaringan di pembuka. Titik terhubung bila berdekatan, pesan berjalan di antaranya, kursor menarik titik di
 * sekitarnya, dan klik menyebarkan pesan dari satu titik ke seluruh jaringan (publish-subscribe).
 */
const box = ref(null)
const canvas = ref(null)
const COLORS = ['#7aa2f7', '#bb9af7', '#7dcfff', '#ff9e64']
const icons = simpul.map((t) => ({ ...t, shape: new Path2D(t.path) }))
let ctx, w = 0, h = 0, reach = 140, nodes = [], packets = [], frame = 0, last = 0, visible = true, spawn = 0
const mouse = { x: 0, y: 0, on: false }

function build() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  w = box.value.clientWidth
  h = box.value.clientHeight
  if (!w || !h) return
  canvas.value.width = w * dpr
  canvas.value.height = h * dpr
  ctx = canvas.value.getContext('2d')
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  const small = w < 640
  reach = small ? 92 : 150
  const big = icons.slice(0, small ? 8 : 12)
  const plain = Math.min(46, Math.round((w * h) / (small ? 7000 : 13000)))
  const cols = Math.ceil(Math.sqrt((big.length * w) / h))
  const rows = Math.ceil(big.length / cols)
  nodes = [
    // Simpul berikon disebar merata agar tidak bertumpuk.
    ...big.map((icon, i) => ({ icon, r: small ? 17 : 23, x: ((i % cols) + 0.3 + Math.random() * 0.4) * (w / cols), y: (Math.floor(i / cols) + 0.3 + Math.random() * 0.4) * (h / rows) })),
    ...Array.from({ length: plain }, () => ({ r: 1.6 + Math.random() * 1.8, x: Math.random() * w, y: Math.random() * h })),
  ].map((n) => ({ ...n, vx: (Math.random() - 0.5) * 14, vy: (Math.random() - 0.5) * 14, glow: 0, color: n.icon?.color ?? COLORS[Math.floor(Math.random() * COLORS.length)] }))
  packets = []
  draw()
}

const near = (n) => nodes.filter((m) => m !== n && Math.hypot(m.x - n.x, m.y - n.y) < reach)

/** wave: pesan berantai; setiap simpul meneruskannya sekali. */
function send(from, to, color, wave) {
  if (packets.length < 160) packets.push({ from, to, color, wave, t: 0 })
}
function publish(x, y) {
  const start = nodes.reduce((a, b) => (Math.hypot(a.x - x, a.y - y) < Math.hypot(b.x - x, b.y - y) ? a : b))
  const wave = new Set([start])
  const color = COLORS[Math.floor(Math.random() * COLORS.length)]
  start.glow = 1
  for (const n of near(start)) { wave.add(n); send(start, n, color, wave) }
}

function step(dt) {
  for (const n of nodes) {
    if (mouse.on) {
      const dx = mouse.x - n.x, dy = mouse.y - n.y, d = Math.hypot(dx, dy)
      if (d < 190 && d > 46) { n.vx += (dx / d) * 26 * dt; n.vy += (dy / d) * 26 * dt }
    }
    if (n.icon) for (const m of nodes) {
      if (!m.icon || m === n) continue
      const dx = n.x - m.x, dy = n.y - m.y, d = Math.hypot(dx, dy) || 1, gap = n.r + m.r + 26
      if (d < gap) { n.vx += (dx / d) * 40 * dt; n.vy += (dy / d) * 40 * dt }
    }
    const speed = Math.hypot(n.vx, n.vy)
    if (speed > 26) { n.vx *= 0.96; n.vy *= 0.96 }
    n.x += n.vx * dt
    n.y += n.vy * dt
    if (n.x < n.r) { n.x = n.r; n.vx = Math.abs(n.vx) } else if (n.x > w - n.r) { n.x = w - n.r; n.vx = -Math.abs(n.vx) }
    if (n.y < n.r) { n.y = n.r; n.vy = Math.abs(n.vy) } else if (n.y > h - n.r) { n.y = h - n.r; n.vy = -Math.abs(n.vy) }
    n.glow = Math.max(0, n.glow - dt * 1.3)
  }
  for (const p of packets) p.t += dt * 2.4
  const arrived = packets.filter((p) => p.t >= 1)
  packets = packets.filter((p) => p.t < 1)
  for (const p of arrived) {
    p.to.glow = 1
    if (p.wave) for (const n of near(p.to)) if (!p.wave.has(n)) { p.wave.add(n); send(p.to, n, p.color, p.wave) }
  }
  if ((spawn -= dt) < 0) {
    spawn = 0.5
    const n = nodes[Math.floor(Math.random() * nodes.length)], to = near(n)
    if (to.length) send(n, to[Math.floor(Math.random() * to.length)], n.color)
  }
}

function draw() {
  if (!ctx) return
  ctx.clearRect(0, 0, w, h)
  ctx.lineWidth = 1
  ctx.strokeStyle = '#7aa2f7'
  for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
    const a = nodes[i], b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y)
    if (d > reach) continue
    ctx.globalAlpha = (1 - d / reach) * 0.42 + Math.max(a.glow, b.glow) * 0.25
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke()
  }
  if (mouse.on) {
    ctx.strokeStyle = '#ff9e64'
    for (const n of nodes) {
      const d = Math.hypot(n.x - mouse.x, n.y - mouse.y)
      if (d > 190) continue
      ctx.globalAlpha = (1 - d / 190) * 0.8
      ctx.beginPath(); ctx.moveTo(mouse.x, mouse.y); ctx.lineTo(n.x, n.y); ctx.stroke()
    }
  }
  for (const n of nodes) {
    if (n.glow) {
      ctx.globalAlpha = n.glow * 0.3
      ctx.fillStyle = n.color
      ctx.beginPath(); ctx.arc(n.x, n.y, n.r + 5 + (1 - n.glow) * 16, 0, 7); ctx.fill()
    }
    ctx.globalAlpha = 1
    ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, 7)
    if (!n.icon) { ctx.fillStyle = n.color; ctx.fill(); continue }
    ctx.fillStyle = '#1f2335'; ctx.fill()
    ctx.strokeStyle = n.color; ctx.globalAlpha = 0.55 + n.glow * 0.45; ctx.lineWidth = 1.5; ctx.stroke(); ctx.lineWidth = 1
    ctx.globalAlpha = 1
    ctx.save()
    const s = (n.r * 1.04) / 24
    ctx.translate(n.x - 12 * s, n.y - 12 * s); ctx.scale(s, s)
    ctx.fillStyle = n.color; ctx.fill(n.icon.shape)
    ctx.restore()
  }
  for (const p of packets) {
    const x = p.from.x + (p.to.x - p.from.x) * p.t, y = p.from.y + (p.to.y - p.from.y) * p.t
    ctx.globalAlpha = 1; ctx.fillStyle = p.color
    ctx.beginPath(); ctx.arc(x, y, p.wave ? 3.4 : 2.4, 0, 7); ctx.fill()
  }
  ctx.globalAlpha = 1
}

function loop(now) {
  step(Math.min(0.05, (now - last) / 1000))
  last = now
  draw()
  frame = requestAnimationFrame(loop)
}
function sync() {
  cancelAnimationFrame(frame)
  if (!moving.value || !visible || document.hidden) return
  last = performance.now()
  frame = requestAnimationFrame(loop)
}

// Kursor dibaca dari seluruh bagian pembuka agar teks di atasnya tidak menghalangi.
function point(e) {
  const r = canvas.value.getBoundingClientRect()
  return [e.clientX - r.left, e.clientY - r.top]
}
const move = (e) => { if (e.pointerType !== 'touch') { [mouse.x, mouse.y] = point(e); mouse.on = true } }
const leave = () => (mouse.on = false)
const click = (e) => { if (moving.value && nodes.length && !e.target.closest('a, button')) publish(...point(e)) }

let sizes, views, area
onMounted(() => {
  area = box.value.closest('section')
  area.addEventListener('pointermove', move)
  area.addEventListener('pointerleave', leave)
  area.addEventListener('click', click)
  document.addEventListener('visibilitychange', sync)
  sizes = new ResizeObserver(() => { if (box.value.clientWidth !== w || Math.abs(box.value.clientHeight - h) > 120) build() })
  sizes.observe(box.value)
  views = new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync() })
  views.observe(box.value)
  build()
})
watch(moving, sync)
onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  sizes?.disconnect()
  views?.disconnect()
  area?.removeEventListener('pointermove', move)
  area?.removeEventListener('pointerleave', leave)
  area?.removeEventListener('click', click)
  document.removeEventListener('visibilitychange', sync)
})
</script>

<template>
  <div ref="box" aria-hidden="true"><canvas ref="canvas" class="block size-full"></canvas></div>
</template>
