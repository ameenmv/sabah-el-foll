<script setup>
// «اللي جوه الساندوتش»: ساندوتش طعمية مصري 3D بيتفتح مع السكرول.
// الأسامي ثابتة في عمودين على الجناب وما بتتحركش، والخط بس هو اللي بيوصل لكل طبقة.
import { onMounted, onBeforeUnmount, ref, computed } from 'vue'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { pinEnd, touch } from '../pin.js'

const INFO = {
  tahini: { n: 'الطحينة', d: 'بتتحط في الآخر، ومحدش في التاريخ قال «كفاية».' },
  salad: { n: 'السلطة', d: 'طماطم وخيار وجرجير. الحتة الفريش.' },
  fries: { n: 'بطاطس', d: 'صوابع مقلية، للي عايز ساندوتشه يشبّع لحد الضهر.' },
  falafel: { n: 'الطعمية', d: 'من الفول مش الحمص. دهبي من بره، وخضرا من جوه.' },
  eggplant: { n: 'بتنجان مقلي', d: 'بالتوم والخل. الإضافة اللي بتفرق.' },
  bread: { n: 'العيش البلدي', d: 'نص رغيف مفتوح جيب. أهم من أي حاجة جواه.' },
}
// مكان كل اسم: عمود (يمين/شمال) ونسبة من طول الشاشة
const SLOTS = { tahini: ['r', 0.22], fries: ['r', 0.45], eggplant: ['r', 0.68], salad: ['l', 0.32], falafel: ['l', 0.55], bread: ['l', 0.78] }

const root = ref(null), cv = ref(null)
const anchors = ref({}) // id → { x, y }
const p = ref(0)
const ready = ref(false)
const failed = ref(false) // مفيش WebGL: نعرض صورة الساندوتش
const vw = ref(innerWidth), vh = ref(innerHeight)
let scene, st, io, ro, onMove, booting = false

const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const labelsOn = computed(() => failed.value ? 0 : ss(0.3, 0.4, p.value) * (1 - ss(0.66, 0.72, p.value)))
const narrow = computed(() => vw.value < 760)
const gutter = computed(() => (narrow.value ? 14 : Math.max(24, vw.value * 0.06)))
const LW = computed(() => (narrow.value ? vw.value * 0.28 : Math.min(280, vw.value * 0.2)))
// نقطة البداية للخط: حرف الاسم اللي ناحية الساندوتش
const edge = (id) => {
  const [side, f] = SLOTS[id]
  const y = vh.value * f
  return side === 'l' ? { x: gutter.value + LW.value + 12, y } : { x: vw.value - gutter.value - LW.value - 12, y }
}
const path = (id) => {
  const a = anchors.value[id]; if (!a) return ''
  const e = edge(id), dir = SLOTS[id][0] === 'l' ? 1 : -1
  return `M${e.x} ${e.y} H${e.x + dir * 28} L${a.x} ${a.y}`
}

async function boot() {
  if (booting) return
  booting = true
  try {
    const [{ createSandwichScene }, { onLost }] = await Promise.all([import('../three/sandwich.js'), import('../three/renderer.js')])
    if (!cv.value) { booting = false; return }
    scene = createSandwichScene(cv.value)
    const fit = () => { const r = cv.value.getBoundingClientRect(); scene.resize(r.width, r.height); vw.value = r.width; vh.value = r.height }
    fit(); ro = new ResizeObserver(fit); ro.observe(cv.value)
    scene.progress(p.value)
    scene.onFrame((out) => { const m = {}; out.forEach((o) => (m[o.id] = { x: o.x, y: o.y })); anchors.value = m })
    onMove = (e) => scene.pointer(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5)
    addEventListener('pointermove', onMove)
    onLost(cv.value, () => { ready.value = false; failed.value = true; scene?.dispose(); scene = null })
    ready.value = true
    io.disconnect()
    io = new IntersectionObserver(([e]) => (e.isIntersecting ? scene?.start() : scene?.stop()))
    io.observe(root.value)
  } catch (err) { failed.value = true; console.warn('الساندوتش 3D مش شغال', err) }
}

onMounted(() => {
  st = ScrollTrigger.create({
    trigger: root.value, start: 'top top', end: pinEnd(root.value), invalidateOnRefresh: true,
    onUpdate: (s) => { p.value = s.progress; scene?.progress(s.progress) },
  })
  io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !scene) boot() }, { rootMargin: '250% 0px' })
  io.observe(root.value)
})
onBeforeUnmount(() => { st?.kill(); io?.disconnect(); ro?.disconnect(); scene?.dispose(); if (onMove) removeEventListener('pointermove', onMove) })
</script>

<template>
  <section id="sandwich" ref="root" class="sw" aria-label="اللي جوه ساندوتش الطعمية">
    <div class="stick">
      <canvas ref="cv" class="gl" :class="{ on: ready }" />
      <img v-if="failed" class="poster" src="/img/sandwich.webp" alt="ساندوتش طعمية مصري" />

      <!-- الخطوط من كل اسم لطبقته -->
      <svg class="lines" :style="{ opacity: labelsOn }" aria-hidden="true">
        <g v-for="id in Object.keys(SLOTS)" :key="id">
          <path :d="path(id)" />
          <circle v-if="anchors[id]" :cx="anchors[id].x" :cy="anchors[id].y" r="4.5" />
        </g>
      </svg>

      <!-- الأسامي: ثابتة مكانها -->
      <div v-for="(slot, id) in SLOTS" :key="id" class="label" :class="slot[0]"
        :style="{ opacity: labelsOn, top: slot[1] * 100 + '%', width: LW + 'px', [slot[0] === 'l' ? 'left' : 'right']: gutter + 'px' }">
        <strong class="display">{{ INFO[id].n }}</strong>
        <span>{{ INFO[id].d }}</span>
      </div>

      <header class="intro" :style="{ opacity: 1 - ss(0.06, 0.14, p), transform: `translateY(${-ss(0.06, 0.14, p) * 40}px)` }">
        <h2 class="display">اللي جـــوه<br /><span class="mark in">السانـــدوتش</span></h2>
        <p class="sub">انزل، وهنفتحه حتة حتة.</p>
      </header>

      <p class="mid display" :style="{ opacity: ss(0.48, 0.54, p) * (1 - ss(0.64, 0.68, p)) }">نص رغيف. وجواه فطار مصر كله.</p>

      <footer class="outro" :style="{ opacity: ss(0.86, 0.94, p), transform: `translateY(${(1 - ss(0.86, 0.94, p)) * 30}px)` }">
        <h3 class="display">ملفوف في ورق جـــرايد.</h3>
        <p>زي ما لازم يكون.</p>
      </footer>
    </div>
  </section>
</template>

<style scoped>
.sw { height: calc(var(--H) * 5.6); position: relative; background: #17120E; color: #F6F1E7; }
.stick { position: sticky; top: 0; height: var(--H); overflow: hidden; }
.gl { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; transition: opacity 1.2s; }
.gl.on { opacity: 1; }
.poster { position: absolute; left: 50%; top: 50%; width: min(calc(var(--H) * 0.46), 70vw); translate: -50% -50%; filter: drop-shadow(0 30px 40px #0008); }

.lines { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; overflow: visible; }
.lines path { fill: none; stroke: #F6F1E766; stroke-width: 1; }
.lines circle { fill: var(--amber); stroke: #17120E; stroke-width: 2; }

.label { position: absolute; translate: 0 -50%; display: grid; gap: 4px; pointer-events: none; }
.label.l { text-align: start; }
.label.r { text-align: end; }
.label strong { font-size: clamp(1.15rem, 1.7vw, 1.6rem); color: var(--amber); line-height: 1.2; }
.label span { font-size: .9rem; color: #F6F1E7a6; line-height: 1.6; }

.intro { position: absolute; top: calc(var(--H) * 0.2); inset-inline-start: var(--gutter); max-width: 520px; }
.intro .kicker { color: #F6F1E799; }
.intro .kicker::before { background: var(--amber); }
.intro h2 { font-size: clamp(3rem, 7vw, 7rem); line-height: 1.05; margin: 12px 0 16px; }
.intro .mark { color: var(--ink); }
.sub { color: #F6F1E7aa; }
.mid { position: absolute; bottom: calc(var(--H) * 0.06); inset-inline: 0; font-size: clamp(1.5rem, 2.6vw, 2.4rem); text-align: center; color: #F6F1E7; }
.outro { position: absolute; bottom: calc(var(--H) * 0.07); inset-inline: 0; text-align: center; }
.outro h3 { font-size: clamp(2.2rem, 5vw, 4.6rem); color: var(--amber); }
.outro p { color: #F6F1E7aa; margin-top: 18px; }

@media (max-width: 760px) {
  .label span { display: none; }
  .label strong { font-size: .95rem; }
  .intro { top: calc(var(--H) * 0.14); }
}
</style>
