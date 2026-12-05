<script setup>
import { ref, reactive, computed, onBeforeUnmount } from 'vue'
import Asset from './Asset.vue'

// المراحل: نية < 0.45 ≤ دهبي < 0.72 ≤ بني < 1 ≤ محروقة
const stageOf = (p) => (p < 0.45 ? 'raw' : p < 0.72 ? 'golden' : p < 1 ? 'brown' : 'burnt')
const colors = { raw: '#8DB36B', golden: '#E3A21A', brown: '#7A4A1C', burnt: '#2A1A10' }

const state = ref('idle') // idle | playing | over
const score = ref(0)
const lives = ref(3)
const best = ref(Number(localStorage.getItem('foul-best') || 0))
const toast = ref('')
const imgs = ref(true) // لو صور الطعمية مش موجودة نرسم دواير ملوّنة
const pats = reactive([0, 1, 2].map(() => ({ p: 0, speed: 0, wait: 0 })))

const level = computed(() => Math.floor(score.value / 5))
const spawn = (t) => { t.p = 0; t.wait = Math.random() * 0.8; t.speed = (0.22 + Math.random() * 0.14) * (1 + level.value * 0.18) }

let raf, last, toastTimer
const say = (m) => { toast.value = m; clearTimeout(toastTimer); toastTimer = setTimeout(() => (toast.value = ''), 900) }

function loop(now) {
  const dt = Math.min((now - last) / 1000, 0.25); last = now
  for (const t of pats) {
    if (t.wait > 0) { t.wait -= dt; continue }
    t.p += t.speed * dt
    if (t.p >= 1.25) { lives.value--; say('اتحرقت!'); spawn(t); if (lives.value <= 0) return end() }
  }
  raf = requestAnimationFrame(loop)
}
function start() {
  score.value = 0; lives.value = 3; state.value = 'playing'
  pats.forEach(spawn); last = performance.now(); raf = requestAnimationFrame(loop)
}
function end() {
  state.value = 'over'; cancelAnimationFrame(raf)
  if (score.value > best.value) { best.value = score.value; localStorage.setItem('foul-best', best.value) }
}
function flip(t) {
  if (state.value !== 'playing' || t.wait > 0) return
  const s = stageOf(t.p)
  if (s === 'raw') return say('لسه نية يا معلم')
  if (s === 'golden') { score.value++; say(['عاش!', 'دهبي!', 'تسلم إيدك', 'كمان واحد'][score.value % 4]) }
  else if (s === 'brown') say('عدّت شوية…')
  else { lives.value--; say('اتحرقت!'); if (lives.value <= 0) { spawn(t); return end() } }
  spawn(t)
}
onBeforeUnmount(() => cancelAnimationFrame(raf))

const ar = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d])

// كارت النتيجة للشير
function shareCard() {
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1080
  const g = c.getContext('2d')
  g.fillStyle = '#1F7A4D'; g.fillRect(0, 0, 1080, 1080)
  g.fillStyle = '#FFC72C'; for (let i = 0; i < 12; i++) { g.beginPath(); g.arc(90 + i * 82, 90, 14, 0, 7); g.fill() }
  g.textAlign = 'center'; g.direction = 'rtl'
  g.font = '110px Lalezar'; g.fillStyle = '#F6E7C8'; g.fillText('عملت', 540, 380)
  g.font = '300px Lalezar'; g.fillStyle = '#D7263D'; g.fillText(ar(score.value), 548, 668); g.fillStyle = '#FFC72C'; g.fillText(ar(score.value), 540, 660)
  g.font = '110px Lalezar'; g.fillStyle = '#F6E7C8'; g.fillText('ساندوتش طعمية', 540, 820)
  g.font = '40px "Readex Pro"'; g.fillText('صباح الفل · الشارع المصري ١', 540, 990)
  const a = document.createElement('a'); a.download = 'foul-score.png'; a.href = c.toDataURL('image/png'); a.click()
}
</script>

<template>
  <section id="game" class="section game">
    <p class="eyebrow">العب</p>
    <h2 class="display h">اقلب الطعمية</h2>
    <p class="how">دوس على الطعمية لما تبقى <b>دهبي</b>. بدري؟ نية. متأخر؟ اتحرقت. معاك ٣ قلوب.</p>

    <div class="hud">
      <span>الساندوتشات: <b>{{ ar(score) }}</b></span>
      <span aria-label="القلوب">{{ '❤'.repeat(Math.max(lives, 0)) }}<i>{{ '♡'.repeat(3 - Math.max(lives, 0)) }}</i></span>
      <span>أحسن رقم: <b>{{ ar(best) }}</b></span>
    </div>

    <div class="pan">
      <Asset class="pan-img" name="pan" alt="طاسة زيت" />
      <div class="slots">
        <button v-for="(t, i) in pats" :key="i" class="pat" :class="[stageOf(t.p), { hidden: t.wait > 0 && state === 'playing' }]"
          :aria-label="`طعمية ${i + 1}`" @pointerdown="flip(t)">
          <img v-if="imgs" :src="`/img/taameya-${stageOf(Math.min(t.p, 1))}.png`" alt="" draggable="false" @error="imgs = false" />
          <span v-else class="disc" :style="{ background: colors[stageOf(Math.min(t.p, 1))] }" />
        </button>
      </div>
      <Transition name="pop"><p v-if="toast" class="toast display">{{ toast }}</p></Transition>

      <div v-if="state !== 'playing'" class="overlay">
        <template v-if="state === 'over'">
          <p class="display result">عملت {{ ar(score) }} ساندوتش</p>
          <p v-if="score && score >= best">رقم جديد يا معلم!</p>
          <div class="row">
            <button class="btn" @click="start">العب تاني</button>
            <button class="btn ghost" @click="shareCard">نزّل النتيجة</button>
          </div>
        </template>
        <button v-else class="btn" @click="start">ولّع النار</button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.game { background: var(--green-deep); color: var(--bread); text-align: center; }
.h { font-size: clamp(3rem, 8vw, 7rem); color: var(--amber); text-shadow: var(--painted); margin: 8px 0 12px; }
.how { max-width: 40ch; margin: 0 auto 28px; }
.how b { color: var(--amber); }
.hud { display: flex; justify-content: center; gap: 32px; font-size: 1.1rem; margin-bottom: 20px; flex-wrap: wrap; }
.hud b { font-family: var(--display); font-size: 1.6rem; color: var(--amber); }
.hud span:nth-child(2) { color: var(--red); letter-spacing: 4px; font-size: 1.4rem; }
.hud i { color: #F6E7C855; font-style: normal; }
.pan { position: relative; width: min(620px, 92vw); aspect-ratio: 1; margin: 0 auto; border-radius: 50%;
  background: radial-gradient(circle, #f2b83a 0%, #c9861a 55%, #2b2b2b 57%, #111 70%); }
.pan-img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; color: transparent; }
.pan-img:is(div) { display: none; }
.slots { position: absolute; inset: 22%; display: grid; grid-template-columns: 1fr 1fr; place-items: center; }
.slots .pat:nth-child(3) { grid-column: span 2; }
.pat { width: clamp(80px, 17vw, 130px); aspect-ratio: 1; background: none; border-radius: 50%; transition: transform .1s, opacity .2s; touch-action: manipulation; }
.pat:active { transform: scale(.9); }
.pat.hidden { opacity: 0; pointer-events: none; }
.pat img { width: 100%; height: 100%; object-fit: contain; }
.disc { display: block; width: 100%; height: 100%; border-radius: 50%; box-shadow: inset 0 -8px 0 #0003, 0 4px 10px #0006; transition: background .3s; }
.pat.golden .disc, .pat.golden img { filter: drop-shadow(0 0 14px #FFC72C); }
.pat.burnt { animation: shake .2s infinite; }
@keyframes shake { 50% { transform: rotate(4deg); } }
.toast { position: absolute; top: 8%; inset-inline: 0; font-size: 2.2rem; color: var(--amber); text-shadow: 2px 2px 0 var(--red); pointer-events: none; }
.pop-enter-active, .pop-leave-active { transition: .25s; }
.pop-enter-from { opacity: 0; transform: scale(.6); }
.pop-leave-to { opacity: 0; transform: translateY(-20px); }
.overlay { position: absolute; inset: 0; border-radius: 50%; background: #0F4A2Ee6; display: grid; place-content: center; gap: 14px; }
.result { font-size: clamp(2.4rem, 6vw, 4rem); color: var(--amber); }
.row { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; }
.btn.ghost { background: transparent; color: var(--bread); box-shadow: inset 0 0 0 2px var(--bread); }
</style>
