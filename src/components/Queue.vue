<script setup>
// الطابور: كل واحد كارت بلونه، والكارت المختار بيكبر ويقول طلبه
import { onMounted, onBeforeUnmount, ref } from 'vue'
import { gsap } from 'gsap'
import Asset from './Asset.vue'

const people = [
  { img: 'moallem', name: 'المعلم', role: 'صاحب العربية', says: '«صباح الفل! الطلب إيه يا باشا؟»', about: 'بيصحى الساعة ٤. بيفتكر طلبك من تالت يوم، وكلمته ما بتتردّش.', bg: '#1D6B44', fg: '#F6F1E7' },
  { img: 'customer-worker', name: 'عم سيد', role: 'أول واحد في الطابور', says: '«نص نص، وزوّد الطحينة.»', about: 'نجّار. بياكل واقف، وبيمشي قبل ما الشمس تطلع.', bg: '#FFC531', fg: '#17130F' },
  { img: 'customer-student', name: 'كريم', role: 'تانية ثانوي', says: '«واحد فول بسرعة، الأتوبيس هيفوتني!»', about: 'دايمًا متأخر، ودايمًا بيلحق. محدش عارف إزاي.', bg: '#C8372D', fg: '#F6F1E7' },
  { img: 'customer-employee', name: 'أستاذ مجدي', role: 'موظف في الحي', says: '«على الحساب يا معلم.»', about: 'بيدفع أول الشهر. الدفتر عند المعلم، والثقة قبل الفلوس.', bg: '#EDE5D3', fg: '#17130F' },
]
const active = ref(0)
const root = ref(null)
let ctx
onMounted(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  ctx = gsap.context(() => {
    gsap.from('.card', { y: 120, opacity: 0, stagger: 0.08, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.row', start: 'top 85%' } })
    gsap.from('.top > *', { y: 30, opacity: 0, stagger: 0.08, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.top', start: 'top 85%' } })
  }, root.value)
})
onBeforeUnmount(() => ctx?.revert())
</script>

<template>
  <section id="queue" ref="root" class="section queue">
    <div class="top">
      <h2 class="h2 display">الوشـــوش <span class="mark">نفســـها</span></h2>
    </div>

    <div class="row">
      <button v-for="(p, i) in people" :key="p.name" class="card" :class="{ on: active === i }"
        :style="{ '--bg': p.bg, '--fg': p.fg }" @mouseenter="active = i" @focus="active = i" @click="active = i">
        <span class="who">
          <strong class="display">{{ p.name }}</strong>
          <small>{{ p.role }}</small>
        </span>
        <span class="says">{{ p.says }}</span>
        <Asset class="face" :name="p.img" :alt="p.name" ratio="2/3" />
      </button>
    </div>

    <Transition name="fade" mode="out-in">
      <p :key="active" class="about"><b>{{ people[active].name }}.</b> {{ people[active].about }}</p>
    </Transition>
  </section>
</template>

<style scoped>
.top { display: grid; gap: 10px; margin-bottom: 48px; }
.row { display: flex; gap: 14px; height: clamp(380px, 58vh, 560px); }
.card {
  flex: 1; position: relative; overflow: hidden; border-radius: var(--r); background: var(--bg); color: var(--fg);
  text-align: start; transition: flex 0.8s var(--ease); isolation: isolate;
}
.card.on { flex: 2.3; }
.face { position: absolute; inset-inline: 0; bottom: 0; height: 88%; width: 100%; object-fit: contain; object-position: bottom; z-index: -1;
  transition: transform 1s var(--ease); transform-origin: bottom; }
.card:not(.on) .face { transform: scale(.9); }
.who { position: absolute; inset-inline-start: 22px; bottom: 22px; display: grid; z-index: 2; }
.who strong { font-size: clamp(1.4rem, 2.4vw, 2.2rem); }
.who small { font-size: .8rem; opacity: .75; }
.card::after { content: ''; position: absolute; inset: 55% 0 0; background: linear-gradient(transparent, color-mix(in srgb, var(--bg) 85%, #000 15%)); z-index: 1; opacity: .9; }
.says {
  position: absolute; top: 22px; inset-inline: 22px; font-family: var(--display); font-weight: 700; font-size: clamp(1.1rem, 1.8vw, 1.6rem); line-height: 1.3;
  opacity: 0; transform: translateY(-10px); transition: opacity .5s .15s, transform .6s .15s var(--ease);
}
.card.on .says { opacity: 1; transform: none; }
.about { margin-top: 28px; max-width: 52ch; color: var(--ink-2); font-size: 1.1rem; }
.about b { color: var(--ink); font-family: var(--display); }
.fade-enter-active, .fade-leave-active { transition: opacity .3s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
@media (max-width: 760px) {
  .row { overflow-x: auto; scroll-snap-type: x mandatory; height: 440px; margin-inline: calc(var(--gutter) * -1); padding-inline: var(--gutter); scrollbar-width: none; }
  .card, .card.on { flex: 0 0 78%; scroll-snap-align: center; }
  .says { opacity: 1; transform: none; }
}
</style>
