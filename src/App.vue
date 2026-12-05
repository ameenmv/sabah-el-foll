<script setup>
import { onMounted, onBeforeUnmount, ref } from 'vue'
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Hero from './components/Hero.vue'
import Street from './components/Street.vue'
import Story from './components/Story.vue'
import Pot from './components/Pot.vue'
import Queue from './components/Queue.vue'
import Orders from './components/Orders.vue'
import Sandwich from './components/Sandwich.vue'
import Game from './components/Game.vue'
import Ending from './components/Ending.vue'

gsap.registerPlugin(ScrollTrigger)
// شريط Safari لما يظهر ويختفي مايخليش الصفحة تعيد الحسابات وتنط
ScrollTrigger.config({ ignoreMobileResize: true })
let lenis, tick, io
const scrolled = ref(false)
const links = [['#story', 'الحكاية'], ['#pot', 'القدرة'], ['#queue', 'الطابور'], ['#game', 'العب']]
const onScroll = () => { scrolled.value = scrollY > 40 }

onMounted(() => {
  addEventListener('scroll', onScroll, { passive: true })
  // نحمّل الـ 3D في الخلفية بدري، عشان لما توصل للقدرة أو الساندوتش يكونوا جاهزين
  const warm = () => { import('./three/pot.js'); import('./three/sandwich.js') }
  addEventListener('load', () => ('requestIdleCallback' in window ? requestIdleCallback(warm, { timeout: 3000 }) : setTimeout(warm, 1500)), { once: true })
  // الماركر الأصفر بيتمسح أول ما الكلمة تدخل الشاشة
  io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { rootMargin: '0px 0px -25% 0px' })
  document.querySelectorAll('.mark').forEach((m) => io.observe(m))
  // للتجربة بس: ?at=<id>&f=<0..1> بيودّي الصفحة لنقطة معيّنة في سكشن
  if (import.meta.env.DEV) {
    const q = new URLSearchParams(location.search), id = q.get('at')
    if (id) setTimeout(() => { const el = document.getElementById(id); if (el) { scrollTo(0, el.offsetTop + (el.offsetHeight - innerHeight) * Number(q.get('f') || 0)); ScrollTrigger.update() } }, 1200)
  }
  // اللمس (آيفون/أندرويد): نسيب سكرول المتصفح الأصلي من غير Lenis، لأنه بيتلخبط مع شريط Safari وزخم السحب
  const touch = matchMedia('(pointer: coarse)').matches
  if (touch) {
    document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
      const t = document.querySelector(a.getAttribute('href')); if (!t) return
      e.preventDefault(); scrollTo({ top: t.getBoundingClientRect().top + scrollY - 20, behavior: 'smooth' })
    }))
  }
  if (touch || matchMedia('(prefers-reduced-motion: reduce)').matches || (import.meta.env.DEV && new URLSearchParams(location.search).has('at'))) return
  lenis = new Lenis({ lerp: 0.1 })
  lenis.on('scroll', ScrollTrigger.update)
  tick = (t) => lenis.raf(t * 1000)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)
  document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const t = document.querySelector(a.getAttribute('href')); if (!t) return
    e.preventDefault(); lenis.scrollTo(t, { offset: -20, duration: 1.4 })
  }))
})
onBeforeUnmount(() => { removeEventListener('scroll', onScroll); io?.disconnect(); if (tick) gsap.ticker.remove(tick); lenis?.destroy() })
</script>

<template>
  <header class="nav" :class="{ scrolled }">
    <a href="#top" class="logo display">صباح الفل</a>
    <nav class="links">
      <a v-for="[h, t] in links" :key="h" :href="h">{{ t }}</a>
    </nav>
    <a href="#game" class="btn cta">العب <span class="arr">←</span></a>
  </header>
  <main>
    <Hero />
    <Street />
    <Story />
    <Pot />
    <Queue />
    <Orders />
    <Sandwich />
    <Game />
    <Ending />
  </main>
</template>

<style scoped>
.nav {
  position: fixed; top: 14px; inset-inline: var(--gutter); z-index: 50; display: flex; justify-content: space-between; align-items: center;
  padding: 8px 8px 8px 8px; padding-inline-start: 20px; border-radius: 999px; transition: background .4s, box-shadow .4s, backdrop-filter .4s;
}
.nav.scrolled { background: #F6F1E7cc; backdrop-filter: blur(14px) saturate(1.5); box-shadow: 0 0 0 1px var(--line), 0 10px 30px #17130F0d; }
.logo { text-decoration: none; font-size: 1.15rem; display: flex; align-items: baseline; gap: 10px; }
.links { display: flex; gap: 4px; padding: 4px; border-radius: 999px; background: #17130F0a; }
.links a { text-decoration: none; font-size: .9rem; padding: 6px 16px; border-radius: 999px; transition: background .25s; }
.links a:hover { background: var(--paper); }
.cta { padding: 10px 20px; }
@media (max-width: 760px) { .links { display: none; } }
</style>
