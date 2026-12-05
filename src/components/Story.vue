<script setup>
import { onMounted, ref } from 'vue'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Asset from './Asset.vue'
const root = ref(null)
const text = 'قبل الشغل، قبل المدرسة، قبل أي حاجة… فيه طابور قدام العربية. عيش بلدي سخن، فول بالزيت الحار، طعمية لسه طالعة من الطاسة، و«صباح الخير يا معلم» اللي بتفتح اليوم.'
const hot = ['طابور', 'سخن،', 'الحار،', 'الطاسة،', 'معلم»']
const words = text.split(' ')
const customers = ['customer-worker', 'customer-student', 'customer-employee']
onMounted(() => {
  const q = gsap.utils.selector(root.value)
  gsap.timeline({ scrollTrigger: { trigger: root.value, start: 'top 70%', end: 'bottom 60%', scrub: true } })
    .to(q('.word'), { opacity: 1, stagger: .1 }, 0)
    .from(q('.cust'), { xPercent: -140, opacity: 0, stagger: .6, duration: 2 }, 0)
})
</script>

<template>
  <section id="story" ref="root" class="section story">
    <p class="eyebrow">الحكاية</p>
    <p class="display big">
      <span v-for="(w, i) in words" :key="i" class="word" :class="{ hot: hot.includes(w) }">{{ w + ' ' }}</span>
    </p>
    <div class="queue" aria-hidden="true">
      <div v-for="c in customers" :key="c" class="cust"><Asset :name="c" ratio="2/3" /></div>
    </div>
  </section>
</template>

<style scoped>
.big { font-size: clamp(2.2rem, 5.5vw, 4.6rem); max-width: 20ch; margin-top: 12px; }
.word { opacity: .15; }
.hot { color: var(--green); }
.queue { display: flex; gap: 3vw; margin-top: 60px; justify-content: flex-start; }
.cust { width: clamp(90px, 14vw, 180px); color: var(--brown); }
</style>
