<script setup>
import { onMounted, onBeforeUnmount } from 'vue'
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Hero from './components/Hero.vue'
import Story from './components/Story.vue'
import Pot from './components/Pot.vue'
import Orders from './components/Orders.vue'
import Dictionary from './components/Dictionary.vue'
import Game from './components/Game.vue'
import Ending from './components/Ending.vue'

gsap.registerPlugin(ScrollTrigger)
let lenis, tick

onMounted(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  lenis = new Lenis()
  lenis.on('scroll', ScrollTrigger.update)
  tick = (t) => lenis.raf(t * 1000)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)
})
onBeforeUnmount(() => { if (tick) gsap.ticker.remove(tick); lenis?.destroy() })
</script>

<template>
  <header class="nav">
    <a href="#top" class="logo display">الشارع المصري <small>١</small></a>
    <nav>
      <a href="#story">الحكاية</a>
      <a href="#pot">القدرة</a>
      <a href="#game">العب</a>
    </nav>
  </header>
  <main>
    <Hero />
    <Story />
    <Pot />
    <Orders />
    <Dictionary />
    <Game />
    <Ending />
  </main>
</template>

<style scoped>
.nav {
  position: fixed; inset: 16px 16px auto; z-index: 50; display: flex; justify-content: space-between; align-items: center;
  padding: 10px 22px; border-radius: 999px; background: #0F4A2Ecc; backdrop-filter: blur(8px); color: var(--bread);
}
.logo { color: var(--amber); text-decoration: none; font-size: 1.4rem; }
.logo small { color: var(--red); }
nav { display: flex; gap: 22px; }
nav a { color: inherit; text-decoration: none; font-size: .95rem; }
nav a:hover { color: var(--amber); }
</style>
