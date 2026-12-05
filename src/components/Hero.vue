<script setup>
import { onMounted, ref } from 'vue'
import { gsap } from 'gsap'
import Asset from './Asset.vue'
const root = ref(null)
const bulbs = Array.from({ length: 14 })
onMounted(() => {
  // اللحظة الوحيدة اللي بتتحرك لوحدها: اللمبات بتنوّر واحدة ورا التانية
  gsap.fromTo(root.value.querySelectorAll('.bulb'),
    { opacity: .15, scale: .7 },
    { opacity: 1, scale: 1, duration: .35, stagger: .09, ease: 'back.out(3)', delay: .3 })
})
</script>

<template>
  <section id="top" ref="root" class="hero">
    <div class="bulbs" aria-hidden="true"><span v-for="(_, i) in bulbs" :key="i" class="bulb" /></div>

    <h1 class="display title">
      <span class="w1">صبـــــــاح</span>
      <span class="cart"><Asset name="cart" alt="عربية فول مصرية" ratio="3/2" /><i class="steam" /></span>
      <span class="w2">الفـــــــل</span>
    </h1>

    <p class="lead">من قبل الشمس ما تطلع، القدرة على النار.<br />والطابور بيبدأ.</p>
    <a href="#game" class="btn">اقلب الطعمية</a>
  </section>
</template>

<style scoped>
.hero {
  min-height: 100svh; background: radial-gradient(120% 80% at 50% 0%, var(--green) 0%, var(--green-deep) 100%);
  color: var(--bread); display: grid; place-items: center; text-align: center; padding: 120px 20px 60px; position: relative; overflow: hidden;
}
.bulbs { position: absolute; top: 90px; inset-inline: 6vw; display: flex; justify-content: space-between; }
.bulbs::before { content: ''; position: absolute; inset: 8px 0 auto; border-top: 2px solid #ffffff33; }
.bulb { width: 18px; height: 18px; border-radius: 50%; background: var(--amber); box-shadow: 0 0 18px 4px #FFC72C99; position: relative; }
.title { display: grid; justify-items: center; font-size: clamp(4.5rem, 15vw, 13rem); text-shadow: var(--painted); }
.w1 { color: var(--amber); }
.w2 { color: var(--bread); margin-top: -.15em; }
.cart { width: min(560px, 80vw); margin-block: -.3em -.12em; position: relative; z-index: 2; color: var(--bread); cursor: pointer; }
.steam { position: absolute; top: 2%; left: 50%; width: 60px; height: 80px; translate: -50% -100%; opacity: 0;
  background: radial-gradient(closest-side, #ffffffaa, transparent); filter: blur(6px); transition: opacity .4s, translate .8s; }
.cart:hover .steam { opacity: 1; translate: -50% -130%; }
.lead { font-size: clamp(1.1rem, 2vw, 1.5rem); margin: 28px 0; max-width: 32ch; }
</style>
