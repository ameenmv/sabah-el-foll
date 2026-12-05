<script setup>
import { ref, reactive, computed, onMounted, onBeforeUnmount } from 'vue'
import Asset from './Asset.vue'

// المراحل: نية < 0.45 ≤ دهبي < 0.72 ≤ بني < 1 ≤ محروقة
const stageOf = (p) => (p < 0.45 ? 'raw' : p < 0.72 ? 'golden' : p < 1 ? 'brown' : 'burnt')
const colors = { raw: '#8DB36B', golden: '#E3A21A', brown: '#7A4A1C', burnt: '#2A1A10' }

const state = ref('idle') // idle | playing | over
const score = ref(0)
const lives = ref(3)
const best = ref(Number(localStorage.getItem('foul-best') || 0))
const toast = ref('')
const imgs = ref(true) // لو صور الطعمية مش موجودة نرسم دواير ملوّنة
const pats = reactive([0, 1, 2].map(() => ({ p: 0, speed: 0, wait: 0 })))

const level = computed(() => Math.floor(score.value / 5))
const spawn = (t) => { t.p = 0; t.wait = Math.random() * 0.8; t.speed = (0.22 + Math.random() * 0.14) * (1 + level.value * 0.18) }

let raf, last, toastTimer
const say = (m) => { toast.value = m; clearTimeout(toastTimer); toastTimer = setTimeout(() => (toast.value = ''), 900) }

function loop(now) {
  const dt = Math.min((now - last) / 1000, 0.25); last = now
  for (const t of pats) {
    if (t.wait > 0) { t.wait -= dt; continue }
    t.p += t.speed * dt
    if (t.p >= 1.25) { lives.value--; say('اتحرقت!'); spawn(t); if (lives.value <= 0) return end() }
  }
  raf = requestAnimationFrame(loop)
}
function start() {
  score.value = 0; lives.value = 3; state.value = 'playing'
  pats.forEach(spawn); last = performance.now(); raf = requestAnimationFrame(loop)
}
function end() {
  state.value = 'over'; cancelAnimationFrame(raf)
  if (score.value > best.value) { best.value = score.value; localStorage.setItem('foul-best', best.value) }
}
function flip(t) {
  if (state.value !== 'playing' || t.wait > 0) return
  const s = stageOf(t.p)
  if (s !== 'raw') scene?.flip(pats.indexOf(t), s)
  if (s === 'raw') return say('لسه نية يا معلم')
  if (s === 'golden') { score.value++; say(['عاش!', 'دهبي!', 'تسلم إيدك', 'كمان واحد'][score.value % 4]) }
  else if (s === 'brown') say('عدّت شوية…')
  else { lives.value--; say('اتحرقت!'); if (lives.value <= 0) { spawn(t); return end() } }
  spawn(t)
}
// ---- الطعمية 3D (three.js بيتحمّل بس لما توصل للعبة) ----
const section = ref(null), cv = ref(null), panEl = ref(null), slotsEl = ref(null)
const is3d = ref(false)
let scene, io, ro
function layout() {
  if (!scene) return
  const r = panEl.value.getBoundingClientRect()
  scene.resize(r.width, r.height)
  ;[...slotsEl.value.children].forEach((b, i) => {
    const br = b.getBoundingClientRect()
    scene.placeFromScreen(i, (br.left + br.width / 2 - r.left) / r.width, (br.top + br.height / 2 - r.top) / r.height, br.width)
  })
}
async function boot() {
  try {
    const [{ createFalafelScene }, { onLost }] = await Promise.all([import('../three/falafel.js'), import('../three/renderer.js')])
    scene = createFalafelScene(cv.value, { count: pats.length })
    scene.bind(() => pats.map((t) => ({ p: t.p, wait: t.wait, playing: state.value === 'playing' })))
    onLost(cv.value, () => { is3d.value = false; ro?.disconnect(); scene?.dispose(); scene = null })
    layout(); is3d.value = true; scene.start()
    ro = new ResizeObserver(layout); ro.observe(panEl.value)
  } catch (e) { console.warn('3D مش شغال، هنكمّل بالصور', e) }
}
onMounted(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !scene) boot()
    else if (scene) e.isIntersecting ? scene.start() : scene.stop()
  }, { rootMargin: '300px' })
  io.observe(section.value)
})
onBeforeUnmount(() => { cancelAnimationFrame(raf); io?.disconnect(); ro?.disconnect(); scene?.dispose() })

const ar = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d])

// كارت النتيجة للشير
function shareCard() {
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1080
  const g = c.getContext('2d')
  g.fillStyle = '#0D3A25'; g.fillRect(0, 0, 1080, 1080)
  g.fillStyle = '#FFC72C'; for (let i = 0; i < 12; i++) { g.beginPath(); g.arc(90 + i * 82, 90, 14, 0, 7); g.fill() }
  g.textAlign = 'center'; g.direction = 'rtl'
  g.font = '900 110px "Thmanyah Serif Display"'; g.fillStyle = '#F6E7C8'; g.fillText('عملت', 540, 380)
  g.font = '900 300px "Thmanyah Serif Display"'; g.fillStyle = '#D7263D'; g.fillText(ar(score.value), 548, 668); g.fillStyle = '#FFC72C'; g.fillText(ar(score.value), 540, 660)
  g.font = '900 110px "Thmanyah Serif Display"'; g.fillStyle = '#F6E7C8'; g.fillText('ساندوتش طعمية', 540, 820)
  g.font = '500 40px "Thmanyah Sans"'; g.fillText('صباح الفل · الشارع المصري ١', 540, 990)
  const a = document.createElement('a'); a.download = 'foul-score.png'; a.href = c.toDataURL('image/png'); a.click()
}
</script>

<template>
  <section id="game" ref="section" class="section game">
    <div class="top">
      <div>
        <h2 class="h2 display">اقلـــب <span class="mark">الطعـــمية</span></h2>
      </div>
      <p class="how">دوس على القرص لما يبقى <b>دهبي</b>. بدري؟ نيّة. متأخر؟ اتحرقت. معاك ٣ فرص.</p>
    </div>

    <div class="frame">
      <div ref="panEl" class="pan" :class="{ is3d }">
        <Asset class="pan-img" name="pan" alt="طاسة زيت" />
        <canvas ref="cv" class="gl" aria-hidden="true" />
        <div ref="slotsEl" class="slots">
          <button v-for="(t, i) in pats" :key="i" class="pat" :class="[stageOf(t.p), { hidden: t.wait > 0 && state === 'playing' }]"
            :aria-label="`طعمية ${i + 1}`" @pointerdown="flip(t)">
            <img v-if="imgs" :src="`/img/taameya-${stageOf(Math.min(t.p, 1))}.webp`" alt="" draggable="false" @error="imgs = false" />
            <span v-else class="disc" :style="{ background: colors[stageOf(Math.min(t.p, 1))] }" />
          </button>
        </div>
        <Transition name="pop"><p v-if="toast" class="toast display">{{ toast }}</p></Transition>
      </div>

      <Transition name="fade">
        <div v-if="state !== 'playing'" class="overlay">
          <template v-if="state === 'over'">
            <p class="kicker light">خلصت الوردية</p>
            <p class="display result">{{ ar(score) }} ساندوتش</p>
            <p v-if="score && score >= best" class="best">رقم جديد يا معلم!</p>
            <div class="btns">
              <button class="btn light" @click="start">العب تاني <span class="arr">←</span></button>
              <button class="btn ghost" @click="shareCard">نزّل النتيجة</button>
            </div>
          </template>
          <template v-else>
            <p class="display result">الطاسة سخنت.</p>
            <button class="btn light" @click="start">ولّع النار <span class="arr">←</span></button>
          </template>
        </div>
      </Transition>
    </div>

    <div class="hud">
      <span class="sc"><img src="/img/sandwich.webp" alt="" /><small>الساندوتشات</small><b class="display">{{ ar(score) }}</b></span>
      <span><small>الفرص</small><b class="lives"><i v-for="n in 3" :key="n" :class="{ off: n > lives }" /></b></span>
      <span><small>أحسن رقم</small><b class="display">{{ ar(best) }}</b></span>
    </div>
  </section>
</template>

<style scoped>
.top { display: flex; justify-content: space-between; align-items: end; gap: 20px; margin-bottom: 40px; flex-wrap: wrap; }
.top .h2 { margin-top: 10px; }
.how { max-width: 34ch; color: var(--ink-2); }
.how b { color: var(--ink); }
.frame {
  position: relative; border-radius: var(--r); overflow: hidden; height: min(78svh, 760px); display: grid; place-items: center;
  background: radial-gradient(70% 70% at 50% 45%, #1F5A3B, var(--green-deep));
}
.pan { position: relative; height: 92%; aspect-ratio: 1; max-width: 96%; }
.pan-img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; filter: drop-shadow(0 40px 50px #0008); }
.pan-img:is(div) { display: none; }
.gl { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 1; }
.slots { position: absolute; inset: 22%; display: grid; grid-template-columns: 1fr 1fr; place-items: center; z-index: 2; }
.slots .pat:nth-child(3) { grid-column: span 2; }
.pat { width: clamp(70px, 14vh, 130px); aspect-ratio: 1; border-radius: 50%; transition: transform .1s, opacity .2s; touch-action: manipulation; }
.pat:active { transform: scale(.92); }
.pat.hidden { opacity: 0; pointer-events: none; }
.pat img { width: 100%; height: 100%; object-fit: contain; }
.disc { display: block; width: 100%; height: 100%; border-radius: 50%; }
.is3d .pat img, .is3d .disc { opacity: 0; }
.toast { position: absolute; top: 4%; inset-inline: 0; text-align: center; font-size: clamp(1.6rem, 3vw, 2.4rem); color: var(--amber); pointer-events: none; z-index: 3; }
.pop-enter-active, .pop-leave-active { transition: .35s var(--ease); }
.pop-enter-from { opacity: 0; transform: translateY(10px) scale(.9); }
.pop-leave-to { opacity: 0; transform: translateY(-14px); }
.overlay { position: absolute; inset: 0; z-index: 4; display: grid; place-content: center; justify-items: center; gap: 18px; text-align: center;
  background: #0D3A25d9; backdrop-filter: blur(6px); color: var(--paper); }
.kicker.light { color: #F6F1E799; }
.kicker.light::before { background: var(--amber); }
.result { font-size: clamp(2.6rem, 6vw, 5rem); font-weight: 900; }
.best { color: var(--amber); }
.btns { display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; }
.btn.ghost { background: transparent; color: var(--paper); box-shadow: inset 0 0 0 1px #F6F1E766; }
.btn.ghost:hover { background: #F6F1E714; }
.fade-enter-active, .fade-leave-active { transition: opacity .4s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
.hud { display: grid; grid-template-columns: repeat(3, 1fr); margin-top: 14px; border-radius: var(--r); background: var(--paper-2); }
.hud span { display: grid; gap: 2px; padding: 18px 22px; }
.hud span + span { border-inline-start: 1px solid var(--line); }
.hud small { color: var(--ink-2); font-size: .8rem; }
.sc { position: relative; padding-inline-end: 90px !important; }
.sc img { position: absolute; inset-inline-end: 14px; top: 50%; translate: 0 -50%; width: 64px; rotate: -12deg; }
.hud b { font-size: 1.8rem; line-height: 1.2; }
.lives { display: flex; gap: 8px; align-items: center; height: 2.2rem; }
.lives i { width: 14px; height: 14px; border-radius: 50%; background: var(--red); transition: .3s; }
.lives i.off { background: transparent; box-shadow: inset 0 0 0 1.5px var(--line); }
</style>
<style scoped>
@media (max-width: 760px) {
  .top { margin-bottom: 20px; }
  .how { font-size: .92rem; }
  /* الفريم مربع بعرض الشاشة، والطاسة تملاه من غير ما تتمط */
  .frame { height: auto; aspect-ratio: 1 / 1.08; margin-inline: calc(var(--gutter) * -0.5); border-radius: 20px; }
  .pan { width: 100%; height: auto; max-width: none; container-type: inline-size; }
  .slots { inset: 18%; }
  .pat { width: 34cqw; touch-action: none; -webkit-tap-highlight-color: transparent; user-select: none; }
  .toast { top: 2%; font-size: 1.5rem; }
  .result { font-size: 2.4rem; }
  .overlay { padding: 20px; }
  /* العداد يفضل لازق تحت وانت بتلعب */
  .hud { position: sticky; bottom: 10px; z-index: 5; box-shadow: 0 10px 30px #17130F22; }
}
@media (max-width: 560px) {
  .hud span { padding: 14px 12px; }
  .hud small { white-space: nowrap; font-size: .72rem; }
  .hud b { font-size: 1.4rem; }
  .sc { padding-inline-end: 52px !important; }
  .sc img { width: 42px; inset-inline-end: 8px; }
}
</style>
