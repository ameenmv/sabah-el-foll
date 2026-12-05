<script setup>
import { onMounted, onBeforeUnmount, ref } from 'vue'
import { gsap } from 'gsap'

// الكلام بيتكتب كلمة كلمة مع السكرول. [img:x] = صورة صغيرة جوه السطر، *كلمة* = ماركر
const src = 'قبل الشغل، قبل المدرسة، قبل أي حاجة… فيه *طابور* قدام العربية [img:pot-front]. عيش بلدي سخن [img:bread]، فول بالزيت الحار [img:plate-oil]، طعمية لسه طالعة من *الطاسة* [img:taameya-golden]، و«صباح الخير يا معلم» اللي بتفتح اليوم.'
const tokens = src.split(' ').map((w) => {
  const img = w.match(/^\[img:([\w-]+)\](.*)$/)
  if (img) return { img: img[1], tail: img[2] }
  const m = w.match(/^\*(.+)\*(.*)$/)
  return m ? { text: m[1], tail: m[2], mark: true } : { text: w }
})

const root = ref(null)
let ctx
onMounted(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  ctx = gsap.context(() => {
    gsap.timeline({ scrollTrigger: { trigger: '.big', start: 'top 80%', end: 'bottom 55%', scrub: true } })
      .fromTo('.tok', { opacity: 0.12 }, { opacity: 1, stagger: 0.1, ease: 'none' }, 0)
      .from('.pic', { scale: 0, rotate: -20, stagger: 0.8, ease: 'back.out(2)', duration: 0.6 }, 0.2)
    gsap.from('.side > *', { y: 24, opacity: 0, stagger: 0.1, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.side', start: 'top 85%' } })
  }, root.value)
})
onBeforeUnmount(() => ctx?.revert())
</script>

<template>
  <section id="story" ref="root" class="section story">
    <div class="side">
      <p class="note">كل شارع في مصر فيه عربية. وكل عربية فيها معلم بيصحى قبل الدنيا كلها.</p>
    </div>
    <p class="big display">
      <template v-for="(t, i) in tokens" :key="i">
        <span v-if="t.img" class="tok pic-wrap"><img class="pic" :src="`/img/${t.img}.webp`" alt="" />{{ t.tail }}</span>
        <span v-else-if="t.mark" class="tok"><span class="mark">{{ t.text }}</span>{{ t.tail }}</span>
        <span v-else class="tok">{{ t.text }}</span>
        {{ ' ' }}
      </template>
    </p>
  </section>
</template>

<style scoped>
.story { position: relative; z-index: 2; background: var(--paper); margin-top: -100vh; margin-top: -100lvh; min-height: 100lvh; padding-top: clamp(80px, 9vw, 130px);
  border-radius: 44px 44px 0 0; box-shadow: 0 -40px 80px #3A1F0E2e; }
.story { display: grid; grid-template-columns: minmax(180px, 1fr) 3fr; gap: 6vw; align-items: start; }
.side { position: sticky; top: 120px; display: grid; gap: 16px; }
.note { color: var(--ink-2); font-size: 1rem; max-width: 26ch; line-height: 1.7; }
.big { font-size: clamp(2.1rem, 4.6vw, 4.6rem); font-weight: 700; line-height: 1.32; }
.pic-wrap { white-space: nowrap; }
.pic { display: inline-block; height: 1.05em; width: auto; vertical-align: -0.18em; margin-inline: .08em; filter: drop-shadow(0 6px 10px #17130F22); }
@media (max-width: 760px) { .story { grid-template-columns: 1fr; } .side { position: static; } }
</style>
