<script setup>
// الشارع وقت الفجر: ٤ طبقات (سما، بيوت، عربية، زباين) كل واحدة بسرعة مختلفة.
// الحركة بتتكتب على الـ style مباشرة (من غير Vue reactivity) عشان تبقى ناعمة على الموبايل.
import { onMounted, onBeforeUnmount, ref } from 'vue'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { pinEnd, touch } from '../pin.js'

const root = ref(null), frame = ref(null), sky = ref(null), houses = ref(null), say = ref(null)
const cart = ref(null), people = ref(null), l1El = ref(null), l2El = ref(null), mark = ref(null), clockEl = ref(null)
let st, onMove, raf = 0, p = 0, mx = 0, my = 0
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const lerp = (a, b, t) => a + (b - a) * t
const AR = '٠١٢٣٤٥٦٧٨٩'
let lastClock = ''

function apply() {
  raf = 0
  const k = ss(0.16, 0.92, p), o = 1 - ss(0, 0.16, p)
  frame.value.style.clipPath = `inset(${o * 12}% ${o * 7}% ${o * 4}% ${o * 7}% round ${o * 36}px)`
  sky.value.style.transform = `translate3d(${mx * -6}px, ${my * -4 - k * 30}px, 0) scale(${1.08 + k * 0.08})`
  houses.value.style.transform = `translate3d(${mx * -14}px, ${my * -8}px, 0) scale(${1 + k * 0.55})`
  say.value.style.transform = `translate3d(${mx * -18}px, ${-k * 60}px, 0) scale(${1 + k * 0.25})`
  cart.value.style.transform = `translate3d(${mx * -26}px, ${lerp(12, 4, k)}%, 0) scale(${lerp(0.62, 1.9, k)})`
  people.value.style.transform = `translate3d(calc(${mx * -40}px + ${ss(0.2, 0.6, p) * 70}vw), ${my * -10}px, 0) scale(${1 + k * 0.35})`
  const out = 1 - ss(0.5, 0.62, p), l2 = ss(0.24, 0.34, p) * out
  l1El.value.style.opacity = ss(0, 0.06, p) * out
  l2El.value.style.opacity = l2
  mark.value.classList.toggle('in', l2 > 0.6)
  const m = Math.round(lerp(270, 345, ss(0, 0.9, p)))
  const c = `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`.replace(/\d/g, (d) => AR[d])
  if (c !== lastClock) { clockEl.value.textContent = c + ' الصبح'; lastClock = c }
}
const queue = () => { if (!raf) raf = requestAnimationFrame(apply) }

onMounted(() => {
  st = ScrollTrigger.create({ trigger: root.value, start: 'top top', end: pinEnd(root.value), invalidateOnRefresh: true, onUpdate: (s) => { p = s.progress; apply() } })
  apply()
  if (matchMedia('(pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    onMove = (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; queue() }
    addEventListener('pointermove', onMove)
  }
})
onBeforeUnmount(() => { st?.kill(); cancelAnimationFrame(raf); if (onMove) removeEventListener('pointermove', onMove) })
</script>

<template>
  <section ref="root" class="street" aria-label="الشارع وقت الفجر">
    <div class="stick">
      <div ref="frame" class="frame">
      <img class="ly sky" src="/img/st-sky.webp" srcset="/img/st-sky-m.webp 1000w, /img/st-sky.webp 2000w" sizes="100vw" alt="" ref="sky" />
      <picture>
        <source media="(max-width: 760px)" srcset="/img/st-houses-p-m.webp" />
        <img class="ly houses" src="/img/st-houses.webp" srcset="/img/st-houses-m.webp 1000w, /img/st-houses.webp 2000w" sizes="100vw" alt="" ref="houses" />
      </picture>

      <div ref="say" class="say">
        <p ref="clockEl" class="time">٤:٣٠ الصبح</p>
        <p class="line display">
          <span ref="l1El">الشارع لسه نايـــم.</span>
          <span ref="l2El" style="opacity:0">إلا <span ref="mark" class="mark">العربـــية.</span></span>
        </p>
      </div>

      <div ref="cart" class="cartwrap">
        <img class="cart" src="/img/st-cart.webp" srcset="/img/st-cart-m.webp 1000w, /img/st-cart.webp 2000w" sizes="(max-width: 760px) 72vw, 34vw" alt="عربية فول مصرية عليها قدرة فول بتطلع بخار" />
      </div>
      <img class="ly people" src="/img/st-people.webp" srcset="/img/st-people-m.webp 1000w, /img/st-people.webp 2000w" sizes="(max-width: 760px) 80vw, 46vw" alt="٣ زباين مستنيين قدام العربية" ref="people" />
      </div>

    </div>
  </section>
</template>

<style scoped>
.street { height: calc(var(--H) * 4); position: relative; background: var(--paper); }
.stick { position: sticky; top: 0; height: var(--H); overflow: hidden; isolation: isolate; }
.frame { position: absolute; inset: 0; overflow: hidden; isolation: isolate; }
.ly, .say, .cartwrap { will-change: transform; }
/* التأخير الناعم للماوس بس، مش على اللمس */
@media (pointer: fine) { .ly, .say, .cartwrap { transition: transform .5s cubic-bezier(.2, .7, .2, 1); } }
.sky { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 100%; transform-origin: 50% 80%; z-index: 0; }
.houses { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 100%; transform-origin: 50% 70%; z-index: 1; }
/* الكلام بين البيوت والعربية */
.say { position: absolute; inset-inline: 0; top: calc(var(--H) * 0.17); text-align: center; z-index: 2; color: var(--ink); transform-origin: 50% 30%; }
.time { font-size: .95rem; color: var(--ink-2); margin-bottom: 6px; }
.line { font-size: clamp(2.6rem, 7vw, 7rem); line-height: 1.08; text-shadow: 0 2px 30px #F6F1E7aa; }
.line > span { display: block; transition: opacity .4s; }
.cartwrap { position: absolute; left: 50%; bottom: calc(var(--H) * 0.04); width: min(34vw, 520px); margin-left: calc(min(34vw, 520px) / -2); transform-origin: 50% 100%; z-index: 3; }
.cart { width: 100%; filter: drop-shadow(0 30px 40px #3A1F0E44); }
.people { scale: -1 1; position: absolute; right: -2vw; bottom: calc(var(--H) * -0.03); width: min(46vw, 760px); transform-origin: 50% 100%; z-index: 4; filter: drop-shadow(0 20px 30px #3A1F0E33); }

@media (max-width: 760px) {
  /* على الموبايل بنستخدم نسخة طولية من البيوت */
  .houses { object-position: 50% 100%; transform-origin: 50% 60%; }
  .say { top: calc(var(--H) * 0.13); }
  .cartwrap { width: 72vw; margin-left: -36vw; bottom: calc(var(--H) * 0.08); }
  .people { width: 78vw; right: -26vw; bottom: calc(var(--H) * -0.01); }
  /* الظلال بتتعاد كل فريم وهي بتكبر: تقيلة على الموبايل */
  .cart, .people { filter: none; }
  .line { text-shadow: none; }
}
@media (prefers-reduced-motion: reduce) { .ly, .say, .cartwrap { transition: none; } }
</style>
