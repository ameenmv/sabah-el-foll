<script setup>
// سكشن القدرة: قدرة 3D حقيقية، والسكرول بيمشّيها في ٤ مراحل:
// النار تحتها ← الغطا يترفع ← المغرفة تغرف ← نشوفها من فوق
import { onMounted, onBeforeUnmount, ref, computed } from 'vue'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { pinEnd, touch } from '../pin.js'
import Asset from './Asset.vue'

const spots = [
  { view: 'pot-front', tag: 'النار', title: 'النار الهادية', body: 'الفول بيتدمس من بالليل على نار واطية، لحد ما يدوب في البق.', glow: '#FF8A3D33' },
  { view: 'pot-open', tag: 'الغطا', title: 'لحظة الغطا', body: 'محدش يفتحه غير المعلم. وأول ما يتفتح، البخار يطلع والطابور كله يسكت.', glow: '#FFFFFF66' },
  { view: 'pot-side', tag: 'المغرفة', title: 'المغرفة', body: 'مغرفة واحدة = طبق. والزبون القديم بياخد مغرفة ونص.', glow: '#FFC53133' },
  { view: 'pot-top', tag: 'من فوق', title: 'ألومنيوم بيلمع', body: 'من كتر المسح كل يوم. القدرة دي عمرها أكبر من نص الزباين.', glow: '#9EC5FF33' },
]
// وضع الكاميرا والقدرة في كل مرحلة
const STAGES = [
  { az: 0, el: 9, dist: 10.5, ty: 1.0, lid: 0, ladle: 0, fire: 1, steam: 0.25, spin: 0 },
  { az: -26, el: 26, dist: 11.5, ty: 1.55, lid: 1, ladle: 0, fire: 0.6, steam: 1, spin: 0.35 },
  { az: 34, el: 22, dist: 11, ty: 1.55, lid: 1, ladle: 1, fire: 0.5, steam: 0.7, spin: 0.55 },
  { az: 18, el: 66, dist: 11.5, ty: 1.0, lid: 0, ladle: 0, fire: 0.35, steam: 0.3, spin: 1.6 },
]
const ar = (n) => '١٢٣٤'[n]
const active = ref(0)
const local = ref(0) // التقدّم جوه المرحلة الحالية (للخط اللي تحت الاسم)
const is3d = ref(false)
const root = ref(null), cv = ref(null)
const words = computed(() => spots[active.value].body.split(' '))
let st, ctx, scene, io, ro, onMove

function go(i) {
  if (!st) return
  window.scrollTo({ top: st.start + (st.end - st.start) * ((i + 0.5) / spots.length), behavior: 'smooth' })
}
let booting = false
async function boot() {
  if (booting) return
  booting = true
  try {
    const [{ createPotScene }, { onLost }] = await Promise.all([import('../three/pot.js'), import('../three/renderer.js')])
    if (!cv.value) { booting = false; return }
    scene = createPotScene(cv.value)
    Object.assign(scene.params, STAGES[0])
    const fit = () => { const r = cv.value.getBoundingClientRect(); scene.resize(r.width, r.height) }
    fit(); ro = new ResizeObserver(fit); ro.observe(cv.value)
    // السكرول بيحرّك القيم دي من مرحلة للتانية
    const tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.inOut', duration: 0.9 } })
    STAGES.slice(1).forEach((s, i) => tl.to(scene.params, s, i + 0.55))
    tl.set({}, {}, STAGES.length)
    ctx.add(() => gsap.to(tl, { progress: 1, ease: 'none', scrollTrigger: { trigger: root.value, start: 'top top', end: pinEnd(root.value), invalidateOnRefresh: true, scrub: touch ? true : 0.8 } }))
    onMove = (e) => scene.pointer(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5)
    addEventListener('pointermove', onMove)
    onLost(cv.value, () => { is3d.value = false; scene?.dispose(); scene = null })
    is3d.value = true
    scene.start()
    io.disconnect()
    io = new IntersectionObserver(([e]) => (e.isIntersecting ? scene?.start() : scene?.stop()))
    io.observe(root.value)
  } catch (err) { booting = false; console.warn('القدرة 3D مش شغالة، هنعرض الصور', err) }
}

onMounted(() => {
  ctx = gsap.context(() => {}, root.value)
  st = ScrollTrigger.create({
    trigger: root.value, start: 'top top', end: pinEnd(root.value), invalidateOnRefresh: true,
    onUpdate: (s) => {
      const x = s.progress * spots.length
      active.value = Math.min(spots.length - 1, Math.floor(x)); local.value = Math.min(1, x - active.value)
    },
  })
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  ctx.add(() => {
    gsap.from('.head', { y: 60, opacity: 0, stagger: 0.1, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: root.value, start: 'top 75%' } })
    gsap.from('.index li, .detail', { x: 40, opacity: 0, stagger: 0.06, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: root.value, start: 'top 40%' } })
    // العنوان بيصغر ويطلع لفوق أول ما السكشن يثبت، عشان القدرة تاخد المسرح
    gsap.to('.head', { scale: 0.62, yPercent: -18, ease: 'none', scrollTrigger: { trigger: root.value, start: 'top top', end: '+=60%', scrub: true } })
  })
  io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !scene) boot() }, { rootMargin: '250% 0px' })
  io.observe(root.value)
})
onBeforeUnmount(() => { st?.kill(); ctx?.revert(); io?.disconnect(); ro?.disconnect(); scene?.dispose(); if (onMove) removeEventListener('pointermove', onMove) })
</script>

<template>
  <section id="pot" ref="root" class="pot" :style="{ height: `calc(var(--H) * ${spots.length * 1.1})`, '--glow': spots[active].glow }">
    <div class="stick">
      <div class="glow" aria-hidden="true" />
      <Transition name="num">
        <span :key="active" class="ghost display" aria-hidden="true">{{ ar(active) }}</span>
      </Transition>

      <canvas ref="cv" class="gl" :class="{ on: is3d }" aria-label="قدرة فول 3D" role="img" />
      <div v-if="!is3d" class="fallback">
        <Transition name="num" mode="out-in"><Asset :key="active" :name="spots[active].view" alt="قدرة الفول" /></Transition>
      </div>

      <header class="head">
        <h2 class="h2 display">تعـــرفها من <span class="mark">ريحـــتها</span></h2>
      </header>

      <ol class="index">
        <li v-for="(s, i) in spots" :key="s.view" :class="{ on: active === i, done: active > i }">
          <button @click="go(i)"><b>{{ ar(i) }}</b>{{ s.tag }}</button>
          <i class="bar" :style="{ '--p': active === i ? local : active > i ? 1 : 0 }" />
        </li>
      </ol>

      <div class="detail" aria-live="polite">
        <span class="tag">{{ ar(active) }} / ٤</span>
        <Transition name="title" mode="out-in"><h3 :key="active" class="display">{{ spots[active].title }}</h3></Transition>
        <p :key="'b' + active" class="body">
          <span v-for="(w, i) in words" :key="i" class="w" :style="{ animationDelay: i * 35 + 'ms' }">{{ w + '\u00a0' }}</span>
        </p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.pot { position: relative; }
.stick { position: sticky; top: 0; height: var(--H); overflow: hidden; }
.glow { position: absolute; inset: 0; background: radial-gradient(50% 55% at 50% 62%, var(--glow), transparent 70%); transition: background 1s; }
.ghost {
  position: absolute; left: 50%; top: 56%; translate: -50% -50%; font-size: min(calc(var(--H) * 0.7), 60vw); line-height: 1;
  color: transparent; -webkit-text-stroke: 1.5px #17130F14; pointer-events: none;
}
.gl { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; transition: opacity 1.2s; }
.gl.on { opacity: 1; }
.fallback { position: absolute; left: 50%; top: 58%; width: min(calc(var(--H) * 0.52), 80vw); translate: -50% -50%; }
.head { position: absolute; top: 96px; inset-inline: 0; text-align: center; transform-origin: 50% 0; z-index: 2; pointer-events: none; }
.head .h2 { margin-top: 8px; font-size: clamp(2.6rem, 6vw, 5.6rem); }
.index { position: absolute; inset-inline-start: var(--gutter); top: 50%; translate: 0 -30%; width: min(280px, 24vw); list-style: none; display: grid; gap: 4px; z-index: 2; }
.index li { position: relative; padding-bottom: 2px; }
.index button { display: flex; gap: 14px; align-items: baseline; width: 100%; font-size: 1.05rem; color: var(--ink-2); padding: 10px 0; transition: color .3s; }
.index b { font-family: var(--display); font-size: .9rem; width: 1.4em; }
.index li.on button, .index li.done button { color: var(--ink); }
.index li.on b { color: var(--green); }
.bar { position: absolute; bottom: 0; inset-inline: 0; height: 1px; background: var(--line); }
.bar::after { content: ''; position: absolute; inset: 0; background: var(--ink); transform-origin: right; transform: scaleX(var(--p, 0)); transition: transform .2s linear; }
.detail { position: absolute; inset-inline-end: var(--gutter); top: 50%; translate: 0 -30%; width: min(320px, 26vw); z-index: 2; }
.tag { font-family: var(--display); font-size: .85rem; color: var(--green); }
.detail h3 { font-size: clamp(1.8rem, 2.8vw, 2.6rem); margin: 6px 0 12px; }
.body { color: var(--ink-2); line-height: 1.75; }
.w { display: inline-block; animation: rise .6s var(--ease) both; }
@keyframes rise { from { opacity: 0; transform: translateY(12px); filter: blur(4px); } }
.title-enter-active, .title-leave-active { transition: opacity .35s, transform .5s var(--ease), filter .4s; }
.title-enter-from { opacity: 0; transform: translateY(18px); filter: blur(6px); }
.title-leave-to { opacity: 0; transform: translateY(-12px); filter: blur(6px); }
.num-enter-active, .num-leave-active { transition: opacity .6s, transform .9s var(--ease); }
.num-enter-from { opacity: 0; transform: translateY(40px) scale(.9); }
.num-leave-to { opacity: 0; transform: translateY(-40px) scale(1.05); }
@media (max-width: 860px) {
  .head { top: 84px; }
  .head .h2 { font-size: 2.4rem; }
  .index { inset: auto 0 150px; translate: none; width: auto; display: flex; justify-content: center; gap: 14px; }
  .index button { font-size: .85rem; gap: 6px; padding: 6px 0; }
  .detail { inset: auto var(--gutter) 28px; translate: none; width: auto; text-align: center; }
  .detail h3 { font-size: 1.5rem; margin: 2px 0 4px; }
  .body { font-size: .95rem; }
  .ghost { font-size: 80vw; top: 50%; }
}
</style>
