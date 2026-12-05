<script setup>
// الطلب: منيو العربية على جنب، طبق كبير في النص، وورقة حساب المعلم تحت
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Asset from './Asset.vue'
import Steam from './Steam.vue'

const plates = [
  { id: 'plate-oil', name: 'بالزيت الحار', note: 'الكلاسيك. كمون وزيت وشطة.', price: 10 },
  { id: 'plate-tahini', name: 'بالطحينة', note: 'للي بيحب يدلّع نفسه الصبح.', price: 12 },
  { id: 'plate-egg', name: 'بالبيض', note: 'فطار تقيل يكفّي لحد العصر.', price: 15 },
  { id: 'plate-alex', name: 'إسكندراني', note: 'طماطم وفلفل وبصل. ريحة البحر.', price: 13 },
]
const ar = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d])
const pick = ref(0)
const ticket = ref([]) // [{ i, n }]
const total = computed(() => ticket.value.reduce((s, t) => s + plates[t.i].price * t.n, 0))
const count = computed(() => ticket.value.reduce((s, t) => s + t.n, 0))
const root = ref(null), plateEl = ref(null)
// السكرول بيقلّب الأطباق لوحده لحد ما الزائر يمسك المنيو بنفسه
const manual = ref(false)
const take = (i) => { manual.value = true; choose(i) }
// الهوفر يحسب بس لو الماوس اتحرك فعلًا (مش لأن الصفحة اتحركت تحته)
const hover = (e, i) => { if (e.movementX || e.movementY) take(i) }

function choose(i) {
  if (i === pick.value) return
  pick.value = i
  // الطبق بينزل تحت المغرفة ويرجع
  gsap.timeline()
    .to(plateEl.value, { y: 10, scale: 0.97, rotate: -2, duration: 0.14, ease: 'power2.in' })
    .to(plateEl.value, { y: 0, scale: 1, rotate: 0, duration: 1, ease: 'elastic.out(1, .45)' })
}
async function add() {
  const row = ticket.value.find((t) => t.i === pick.value)
  row ? row.n++ : ticket.value.push({ i: pick.value, n: 1 })
  await nextTick()
  const el = root.value.querySelector(`[data-row="${pick.value}"]`)
  if (el) gsap.fromTo(el, { backgroundColor: '#FFC531', x: -8 }, { backgroundColor: 'rgba(255,197,49,0)', x: 0, duration: 0.9, ease: 'expo.out' })
  gsap.fromTo(root.value.querySelector('.total b'), { scale: 1.3 }, { scale: 1, duration: 0.6, ease: 'back.out(3)' })
}
const clear = () => { ticket.value = [] }

let ctx, mm
const drive = (self) => { manual.value = false; choose(Math.min(plates.length - 1, Math.floor(self.progress * plates.length))) }
onMounted(() => {
  mm = gsap.matchMedia()
  // ديسكتوب: أول مرة السكشن بيثبت، والسكرول بيغرف الأطباق الأربعة واحد ورا التاني.
  // بعد ما يخلص (أو لو الزائر مسك المنيو بنفسه) الاختيار بيبقى بتاعه.
  mm.add('(min-width: 1001px)', () => {
    ScrollTrigger.create({
      trigger: root.value, start: 'top top', end: () => '+=' + innerHeight * 2.4, pin: true, anticipatePin: 1,
      onUpdate: drive,
    })
  })
  // موبايل: السكشن طويل فمش هيثبت، بس السكرول برضه بيقلّب الأطباق وهو معدّي
  mm.add('(max-width: 1000px)', () => {
    ScrollTrigger.create({ trigger: plateEl.value, start: 'top 70%', end: '+=' + innerHeight * 0.9, onUpdate: drive })
  })
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  ctx = gsap.context(() => {
    gsap.from('.menu li', { x: 40, opacity: 0, stagger: 0.07, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.menu', start: 'top 80%' } })
    gsap.from('.stage', { y: 80, opacity: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: '.stage', start: 'top 85%' } })
    gsap.from('.slip', { y: 60, rotate: 6, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.slip', start: 'top 90%' } })
  }, root.value)
})
onBeforeUnmount(() => { ctx?.revert(); mm?.revert() })
</script>

<template>
  <section ref="root" class="section orders">
    <div class="top">
      <h2 class="h2 display">تاخـــده <span class="mark">إزاي؟</span></h2>
    </div>

    <div class="layout">
      <!-- منيو العربية -->
      <ol class="menu" aria-label="المنيو">
        <li v-for="(p, i) in plates" :key="p.id" :class="{ on: pick === i }">
          <button :aria-pressed="pick === i" @click="take(i)" @focus="take(i)" @pointermove="hover($event, i)">
            <span class="n">{{ ar(i + 1) }}</span>
            <span class="name display">{{ p.name }}</span>
            <span class="dots" aria-hidden="true" />
            <span class="price display">{{ ar(p.price) }}<small> ج</small></span>
            <span class="note">{{ p.note }}</span>
          </button>
        </li>
      </ol>

      <!-- الطبق -->
      <div class="stage">
        <div ref="plateEl" class="plate">
          <Asset class="empty" name="plate-empty" alt="" />
          <Transition name="scoop">
            <Asset :key="plates[pick].id" class="food" :name="plates[pick].id" :alt="plates[pick].name" />
          </Transition>
          <Steam class="psteam" :rate="9" :spread="0.35" :alpha="0.12" color="120,110,100" />
        </div>
        <div class="actions">
          <button class="btn" @click="manual = true; add()">ضيف للطلب <span class="arr">+</span></button>
          <span class="hint">{{ plates[pick].name }} · {{ ar(plates[pick].price) }} ج</span>
        </div>
      </div>

      <!-- ورقة حساب المعلم -->
      <aside class="slip" aria-live="polite">
        <header>
          <strong class="display">حساب الترابيزة</strong>
          <small>{{ count ? ar(count) + ' طبق' : 'لسه ما طلبتش' }}</small>
        </header>
        <TransitionGroup name="row" tag="ul">
          <li v-for="t in ticket" :key="t.i" :data-row="t.i">
            <span class="q">{{ ar(t.n) }}×</span>
            <span>{{ plates[t.i].name }}</span>
            <span class="dots" aria-hidden="true" />
            <span class="display">{{ ar(plates[t.i].price * t.n) }}</span>
          </li>
        </TransitionGroup>
        <p v-if="!ticket.length" class="empty-note">اختار طبق من المنيو، ودوس «ضيف للطلب».</p>
        <footer>
          <span class="total">الحساب <b class="display">{{ ar(total) }}</b> ج</span>
          <button v-if="ticket.length" class="clear" @click="clear">امسح</button>
        </footer>
      </aside>
    </div>
  </section>
</template>

<style scoped>
.orders { background: var(--paper-2); border-radius: var(--r); margin-inline: clamp(8px, 1.5vw, 20px); }
.top { display: grid; gap: 10px; margin-bottom: clamp(36px, 5vw, 64px); }
.layout { display: grid; grid-template-columns: 1fr 1.2fr 0.85fr; gap: clamp(24px, 4vw, 64px); align-items: center; }

/* المنيو */
.menu { list-style: none; border-top: 1px solid var(--line); }
.menu li { border-bottom: 1px solid var(--line); }
.menu button { width: 100%; display: grid; grid-template-columns: 2em auto 1fr auto; align-items: baseline; gap: 0 10px; padding: 18px 0; text-align: start; }
.n { font-family: var(--display); font-size: .85rem; color: var(--ink-2); }
.name { font-size: clamp(1.4rem, 2.2vw, 2rem); transition: color .3s; }
.dots { border-bottom: 2px dotted #17130F33; translate: 0 -6px; }
.price { font-size: 1.3rem; }
.price small { font-family: var(--body); font-size: .8rem; color: var(--ink-2); }
.note { grid-column: 2 / -1; color: var(--ink-2); font-size: .92rem; max-height: 0; opacity: 0; overflow: hidden; transition: max-height .5s var(--ease), opacity .4s, margin .4s; }
.menu li.on .note { max-height: 3em; opacity: 1; margin-top: 4px; }
.menu li.on .name, .menu li.on .n { color: var(--green); }

/* الطبق */
.stage { display: grid; justify-items: center; gap: 22px; }
.plate { position: relative; width: min(100%, 460px); aspect-ratio: 1; filter: drop-shadow(0 30px 40px #17130F26); }
.plate :deep(img) { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; }
.psteam { left: 15%; width: 70%; top: -30%; height: 60%; }
.scoop-enter-active { transition: clip-path .9s var(--ease), transform .9s var(--ease); }
.scoop-leave-active { transition: opacity .5s; }
.scoop-enter-from { clip-path: circle(0% at 50% 45%); transform: rotate(-20deg); }
.scoop-enter-to { clip-path: circle(75% at 50% 50%); }
.scoop-leave-to { opacity: 0; }
.actions { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; justify-content: center; }
.hint { color: var(--ink-2); font-size: .95rem; }

/* ورقة الحساب: حرفها التحتاني مسنّن زي ورق الدفتر */
.slip {
  background: #FFFDF7; padding: 22px 22px 34px; rotate: -1.5deg; filter: drop-shadow(0 14px 22px #17130F1F);
  --z: 9px;
  mask: linear-gradient(#000 0 0) top / 100% calc(100% - var(--z)) no-repeat,
        conic-gradient(from 135deg at 50% 0, #000 90deg, #0000 0) bottom / calc(var(--z) * 2) var(--z) repeat-x;
  font-size: .98rem;
}
.slip header { display: flex; justify-content: space-between; align-items: baseline; border-bottom: 1px dashed #17130F33; padding-bottom: 12px; margin-bottom: 8px; }
.slip header strong { font-size: 1.25rem; }
.slip header small { color: var(--ink-2); }
.slip ul { list-style: none; min-height: 40px; }
.slip li { display: grid; grid-template-columns: auto auto 1fr auto; gap: 8px; align-items: baseline; padding: 6px 4px; border-radius: 6px; }
.slip .q { color: var(--green); font-family: var(--display); }
.empty-note { color: var(--ink-2); font-size: .9rem; padding: 10px 0; }
.slip footer { display: flex; justify-content: space-between; align-items: baseline; border-top: 2px solid var(--ink); margin-top: 10px; padding-top: 12px; }
.total b { font-size: 1.8rem; margin-inline: 6px; display: inline-block; }
.clear { font-size: .85rem; color: var(--ink-2); text-decoration: underline; }
.row-enter-active { transition: all .5s var(--ease); }
.row-enter-from { opacity: 0; transform: translateY(-8px); }
.row-leave-active { transition: opacity .3s; }
.row-leave-to { opacity: 0; }

/* ديسكتوب: السكشن على قد الشاشة بالظبط عشان يثبت كله */
@media (min-width: 1001px) {
  .orders { height: 100svh; padding-block: 104px 32px; display: flex; flex-direction: column; }
  .top { margin-bottom: 16px; }
  .top .h2 { font-size: clamp(2.6rem, 5vw, 5rem); }
  .layout { flex: 1; min-height: 0; }
  .plate { width: min(100%, 420px, calc(100svh - 440px)); }
}
@media (max-width: 1000px) {
  .layout { grid-template-columns: 1fr; }
  .stage { order: -1; }
  .plate { width: min(80vw, 380px); }
}
</style>
