<script setup>
// الشارع وقت الفجر: ٤ طبقات (سما، بيوت، عربية، زباين) كل واحدة بسرعة مختلفة.
// الكاميرا بتدخل في الشارع، الزباين بيخرجوا من الكادر، والعربية بتعدّي قدام الكلام.
import { onMounted, onBeforeUnmount, ref, computed } from 'vue'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

const root = ref(null)
const p = ref(0)
const mx = ref(0), my = ref(0)
let st, onMove
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const lerp = (a, b, t) => a + (b - a) * t

// t: دخول الكاميرا (ناعم)
const t = computed(() => ss(0.16, 0.92, p.value))
// البداية: كارت بهوامش ومدوّر، يكبر لحد ما يملا الشاشة وبعدين الكاميرا تبدأ
const open = computed(() => ss(0, 0.16, p.value))
const clip = computed(() => { const k = 1 - open.value; return `inset(${k * 12}% ${k * 7}% ${k * 4}% ${k * 7}% round ${k * 36}px)` })
const L = computed(() => {
  const k = t.value
  return {
    sky: `translate3d(${mx.value * -6}px, ${my.value * -4 - k * 30}px, 0) scale(${1.08 + k * 0.08})`,
    houses: `translate3d(${mx.value * -14}px, ${my.value * -8}px, 0) scale(${1 + k * 0.55})`,
    text: `translate3d(${mx.value * -18}px, ${-k * 60}px, 0) scale(${1 + k * 0.25})`,
    cart: `translate3d(${mx.value * -26}px, ${lerp(12, 4, k)}%, 0) scale(${lerp(0.62, 1.9, k)})`,
    people: `translate3d(${mx.value * -40 + ss(0.2, 0.6, p.value) * 70}vw, ${my.value * -10}px, 0) scale(${1 + k * 0.35})`,
  }
})
const l1 = computed(() => ss(0, 0.06, p.value) * (1 - ss(0.5, 0.62, p.value)))
const l2 = computed(() => ss(0.24, 0.34, p.value) * (1 - ss(0.5, 0.62, p.value)))
const clock = computed(() => { const m = Math.round(lerp(270, 345, ss(0, 0.9, p.value))); return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`.replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]) })

onMounted(() => {
  st = ScrollTrigger.create({ trigger: root.value, start: 'top top', end: 'bottom bottom', onUpdate: (s) => (p.value = s.progress) })
  if (matchMedia('(pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    onMove = (e) => { mx.value = e.clientX / innerWidth - 0.5; my.value = e.clientY / innerHeight - 0.5 }
    addEventListener('pointermove', onMove)
  }
})
onBeforeUnmount(() => { st?.kill(); if (onMove) removeEventListener('pointermove', onMove) })
</script>

<template>
  <section ref="root" class="street" aria-label="الشارع وقت الفجر">
    <div class="stick">
      <div class="frame" :style="{ clipPath: clip }">
      <img class="ly sky" src="/img/st-sky.webp" srcset="/img/st-sky-m.webp 1000w, /img/st-sky.webp 2000w" sizes="100vw" alt="" :style="{ transform: L.sky }" />
      <img class="ly houses" src="/img/st-houses.webp" srcset="/img/st-houses-m.webp 1000w, /img/st-houses.webp 2000w" sizes="100vw" alt="" :style="{ transform: L.houses }" />

      <div class="say" :style="{ transform: L.text }">
        <p class="time">{{ clock }} الصبح</p>
        <p class="line display">
          <span :style="{ opacity: l1 }">الشارع لسه نايـــم.</span>
          <span :style="{ opacity: l2 }">إلا <span class="mark" :class="{ in: l2 > 0.6 }">العربـــية.</span></span>
        </p>
      </div>

      <div class="cartwrap" :style="{ transform: L.cart }">
        <img class="cart" src="/img/st-cart.webp" srcset="/img/st-cart-m.webp 1000w, /img/st-cart.webp 2000w" sizes="(max-width: 760px) 72vw, 34vw" alt="عربية فول مصرية عليها قدرة فول بتطلع بخار" />
      </div>
      <img class="ly people" src="/img/st-people.webp" srcset="/img/st-people-m.webp 1000w, /img/st-people.webp 2000w" sizes="(max-width: 760px) 80vw, 46vw" alt="٣ زباين مستنيين قدام العربية" :style="{ transform: L.people }" />
      </div>

    </div>
  </section>
</template>

<style scoped>
.street { height: 400vh; position: relative; background: var(--paper); }
.stick { position: sticky; top: 0; height: 100svh; overflow: hidden; isolation: isolate; }
.frame { position: absolute; inset: 0; overflow: hidden; isolation: isolate; }
.ly, .say, .cartwrap { will-change: transform; transition: transform .5s cubic-bezier(.2, .7, .2, 1); }
.sky { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 100%; transform-origin: 50% 80%; z-index: 0; }
.houses { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 100%; transform-origin: 50% 70%; z-index: 1; }
/* الكلام بين البيوت والعربية */
.say { position: absolute; inset-inline: 0; top: 17vh; text-align: center; z-index: 2; color: var(--ink); transform-origin: 50% 30%; }
.time { font-size: .95rem; color: var(--ink-2); margin-bottom: 6px; }
.line { font-size: clamp(2.6rem, 7vw, 7rem); line-height: 1.08; text-shadow: 0 2px 30px #F6F1E7aa; }
.line > span { display: block; transition: opacity .4s; }
.cartwrap { position: absolute; left: 50%; bottom: 4vh; width: min(34vw, 520px); margin-left: calc(min(34vw, 520px) / -2); transform-origin: 50% 100%; z-index: 3; }
.cart { width: 100%; filter: drop-shadow(0 30px 40px #3A1F0E44); }
.people { scale: -1 1; position: absolute; right: -2vw; bottom: -3vh; width: min(46vw, 760px); transform-origin: 100% 100%; z-index: 4; filter: drop-shadow(0 20px 30px #3A1F0E33); }

@media (max-width: 760px) {
  .houses { object-position: 50% 100%; }
  .say { top: 13vh; }
  .cartwrap { width: 72vw; margin-left: -36vw; bottom: 8vh; }
  .people { width: 80vw; right: -18vw; }
}
@media (prefers-reduced-motion: reduce) { .ly, .say, .cartwrap { transition: none; } }
</style>
