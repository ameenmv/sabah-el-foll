<script setup>
import { onMounted, onBeforeUnmount, ref } from 'vue'
import { gsap } from 'gsap'
import Asset from './Asset.vue'

const root = ref(null)
let ctx, onMove
onMounted(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  ctx = gsap.context(() => {
    // الدخول: الكلمتين بيطلعوا من ورا خط، والعربية بتقف بينهم
    gsap.timeline({ defaults: { ease: 'expo.out' } })
      .from('.l1 > span', { yPercent: 110, duration: 1.4 }, 0.1)
      .from('.l2 > span', { yPercent: 60, opacity: 0, duration: 1.4 }, 0.22)
      .from('.cart', { y: -60, opacity: 0, duration: 1.4, ease: 'bounce.out' }, 1.1)
      .from('.meta > *, .foot > *', { y: 16, opacity: 0, duration: 1, stagger: 0.06 }, 0.8)

    // السكرول: الكلمتين بيبعدوا عن بعض والعربية بتقرّب
    gsap.timeline({ scrollTrigger: { trigger: root.value, start: 'top top', end: 'bottom top', scrub: true } })
      .to('.l1', { xPercent: 22 }, 0)
      .to('.l2', { xPercent: -22 }, 0)
      .to('.cart', { yPercent: -6, scale: 1.06 }, 0)
      .to('.meta, .foot', { opacity: 0 }, 0)

    if (!matchMedia('(pointer: coarse)').matches) {
      const rx = gsap.quickTo('.cart-tilt', 'rotationY', { duration: 1, ease: 'power3.out' })
      const ry = gsap.quickTo('.cart-tilt', 'rotationX', { duration: 1, ease: 'power3.out' })
      onMove = (e) => { rx((e.clientX / innerWidth - 0.5) * 14); ry(-(e.clientY / innerHeight - 0.5) * 8) }
      addEventListener('pointermove', onMove)
    }
  }, root.value)
})
onBeforeUnmount(() => { ctx?.revert(); if (onMove) removeEventListener('pointermove', onMove) })
</script>

<template>
  <section id="top" ref="root" class="hero">
    <div class="meta wrap">
      <span>الحلقة ١ من «الشارع المصري»</span>
      <span>٥:٤٥ الصبح · أي شارع في مصر</span>
    </div>

    <h1 class="title display" aria-label="صباح الفل">
      <span class="line l1"><span>صبـــــــاح</span></span>
      <span class="line l2"><span>الفــ<span class="gap">ـــــــ<span class="cart"><span class="cart-tilt"><Asset name="cart" alt="عربية فول مصرية" ratio="3/2" /></span></span></span>ــل</span></span>
    </h1>

    <div class="foot wrap">
      <p>من قبل الشمس ما تطلع، القدرة على النار.<br />والطابور بيبدأ.</p>
      <a href="#story" class="scroll"><i /> انزل</a>
    </div>
  </section>
</template>

<style scoped>
.hero { min-height: 100svh; position: relative; display: grid; grid-template-rows: auto 1fr auto; padding-top: 96px; overflow: clip; perspective: 1400px; }
.meta { display: flex; justify-content: space-between; font-size: .85rem; color: var(--ink-2); }
.title { align-self: center; display: grid; justify-items: center; font-weight: 900; font-size: clamp(4.5rem, 16vw, 17rem); line-height: .92; letter-spacing: -0.02em; }
/* الخط ليه ديول طويلة تحت (زي الحاء)، فبنسيب لها مكان بدل ما تتقص */
.line { display: block; padding-block: .08em .32em; margin-bottom: -.26em; }
.l1 { overflow: clip; }
.line > span { display: block; }
.l2 span { color: var(--green); }
.gap { position: relative; }
/* العربية واقفة على خط الكشيدة نفسه (--seat بتتظبط على حسب الخط) */
.cart { position: absolute; left: 50%; bottom: var(--seat, .385em); width: 1.5em; translate: -50% 0; z-index: 2; }
.cart :deep(img) { width: 100%; }
.cart-tilt { transform-style: preserve-3d; filter: drop-shadow(0 40px 40px #17130F2e); }
.foot { display: flex; justify-content: space-between; align-items: end; padding-bottom: 28px; gap: 20px; }
.foot p { font-size: clamp(1rem, 1.5vw, 1.2rem); max-width: 30ch; line-height: 1.6; }
.scroll { display: inline-flex; align-items: center; gap: 10px; font-size: .85rem; color: var(--ink-2); text-decoration: none; }
.scroll i { width: 1px; height: 36px; background: var(--ink); position: relative; overflow: hidden; }
.scroll i::after { content: ''; position: absolute; inset: 0; background: var(--paper); animation: drip 1.8s var(--ease) infinite; }
@keyframes drip { from { transform: translateY(-100%); } to { transform: translateY(100%); } }
@media (max-width: 760px) {
  .meta span:last-child { display: none; }
  .title { font-size: 17.5vw; }
  .scroll { display: none; }
}
</style>
