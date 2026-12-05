<script setup>
// بخار طالع طول الوقت: كانفاس خفيف، بيقف لوحده لما يبقى برة الشاشة
import { onMounted, onBeforeUnmount, ref } from 'vue'
const props = defineProps({
  rate: { type: Number, default: 14 },     // كام نفس في الثانية
  spread: { type: Number, default: 0.35 }, // عرض المصدر كنسبة من عرض الكانفاس
  size: { type: Number, default: 1 },
  color: { type: String, default: '255,255,255' },
  alpha: { type: Number, default: 0.22 },
})
const cv = ref(null)
let raf, io, ro, visible = false, parts = [], acc = 0, last = 0, w = 0, h = 0, dpr = 1

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
const coarse = matchMedia('(pointer: coarse)').matches

function resize() {
  const r = cv.value.getBoundingClientRect()
  dpr = Math.min(devicePixelRatio, 2); w = r.width; h = r.height
  cv.value.width = w * dpr; cv.value.height = h * dpr
}
function frame(now) {
  raf = requestAnimationFrame(frame)
  const dt = Math.min((now - last) / 1000, 0.05); last = now
  const g = cv.value.getContext('2d')
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h)
  acc += dt * props.rate * (coarse ? 0.6 : 1)
  while (acc > 1) {
    acc--
    const r0 = (w * 0.06 + Math.random() * w * 0.05) * props.size
    parts.push({ x: w / 2 + (Math.random() - 0.5) * w * props.spread, y: h, r: r0, life: 0,
      max: 2.2 + Math.random() * 1.6, vx: (Math.random() - 0.5) * 12, vy: -(h * 0.28 + Math.random() * h * 0.12), ph: Math.random() * 6 })
  }
  for (const p of parts) {
    p.life += dt
    p.x += (p.vx + Math.sin(p.life * 1.7 + p.ph) * 14) * dt
    p.y += p.vy * dt
    p.r += dt * w * 0.05 * props.size
  }
  parts = parts.filter((p) => p.life < p.max)
  for (const p of parts) {
    const k = p.life / p.max
    const a = props.alpha * Math.sin(Math.PI * Math.min(k * 1.4, 1)) * (1 - k)
    const grd = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r)
    grd.addColorStop(0, `rgba(${props.color},${a})`); grd.addColorStop(1, `rgba(${props.color},0)`)
    g.fillStyle = grd; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill()
  }
}
const play = () => { if (!raf && visible) { last = performance.now(); raf = requestAnimationFrame(frame) } }
const stop = () => { cancelAnimationFrame(raf); raf = 0 }
onMounted(() => {
  if (reduce) return
  resize()
  ro = new ResizeObserver(resize); ro.observe(cv.value)
  io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? play() : stop() })
  io.observe(cv.value)
})
onBeforeUnmount(() => { stop(); io?.disconnect(); ro?.disconnect() })
</script>

<template><canvas ref="cv" class="steam-cv" aria-hidden="true" /></template>

<style scoped>
.steam-cv { position: absolute; pointer-events: none; }
</style>
