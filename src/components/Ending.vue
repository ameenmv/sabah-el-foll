<script setup>
// القفلة: «المكـــان» بتتمط مع السكرول، العربية تطلع في الكشيدة، وبعدين ينزل عليها المشمّع وتتقفل
import { onMounted, onBeforeUnmount, ref, computed } from 'vue'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { pinEnd, touch } from '../pin.js'

const root = ref(null)
const p = ref(0)
const vw = ref(innerWidth)
let st
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }

const stretch = computed(() => ss(0.08, 0.45, p.value))            // المد
const rise = computed(() => ss(0.3, 0.55, p.value))               // العربية بتطلع
const outro = computed(() => ss(0.6, 0.75, p.value))
const maxK = computed(() => (vw.value < 760 ? 9 : 22))
const kashida = computed(() => 'ـ'.repeat(3 + Math.round(stretch.value * maxK.value)))

const top = () => window.scrollTo({ top: 0, behavior: 'smooth' })
const onResize = () => (vw.value = innerWidth)

onMounted(() => {
  st = ScrollTrigger.create({ trigger: root.value, start: 'top top', end: pinEnd(root.value), invalidateOnRefresh: true, onUpdate: (s) => (p.value = s.progress) })
  addEventListener('resize', onResize)
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) p.value = 1
})
onBeforeUnmount(() => { st?.kill(); removeEventListener('resize', onResize) })
</script>

<template>
  <footer ref="root" class="end" aria-label="آخر اليوم">
    <div class="stick">
      <h2 class="display h" aria-label="بكرة الصبح، نفس المكان.">
        <span class="l1">بكـــرة الصبح،</span>
        <span class="l2"><span class="mark in">نفس المكـ<span class="gap">{{ kashida }}<span class="cart"
          :style="{ transform: `translateY(${(1 - rise) * 60}%)`, opacity: rise }">
          <img class="covered" loading="lazy" decoding="async" src="/img/cart-covered.webp" alt="عربية الفول متغطية بالمشمّع" />
        </span></span>ـان.</span></span>
      </h2>

      <div class="foot" :style="{ opacity: outro, transform: `translateY(${(1 - outro) * 20}px)` }">
        <p class="closed">اتقفلت. فاتحين ٥:٤٥ الصبح.</p>
        <button class="btn" @click="top">ارجع للأول <span class="arr">↑</span></button>
        <small>مشروع شخصي غير رسمي.</small>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.end { height: calc(var(--H) * 3.2); position: relative; background: var(--paper); }
.stick { position: sticky; top: 0; height: var(--H); overflow: hidden; display: grid; place-content: center; justify-items: center; text-align: center; padding-inline: var(--gutter); }
.h { font-size: clamp(2.6rem, 8.5vw, 8.5rem); line-height: 1.05; margin-top: 16px; white-space: nowrap; }
.l1, .l2 { display: block; }
.l2 { padding-top: 1.95em; } /* مكان للعربية فوق الكشيدة */
.gap { position: relative; }
.cart { position: absolute; left: 50%; bottom: .385em; width: 2.7em; translate: -50% 0; }
.cart :deep(img) { width: 100%; filter: drop-shadow(0 30px 30px #17130F2e); }
.covered { display: block; width: 100%; filter: drop-shadow(0 30px 30px #17130F2e); }
.foot { margin-top: 48px; display: grid; justify-items: center; gap: 16px; }
.closed { font-size: 1.1rem; color: var(--ink-2); }
.foot small { font-size: .78rem; color: var(--ink-2); opacity: .7; }
</style>
