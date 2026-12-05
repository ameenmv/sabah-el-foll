<script setup>
import { ref } from 'vue'
const words = [
  ['المعلم', 'صاحب العربية. كلمته ما بتتردّش، وبيفتكر طلبك من تالت يوم.'],
  ['نص نص', 'ساندوتش نصه فول ونصه طعمية. للي مش عارف يختار.'],
  ['عيش سخن', 'الطلب اللي محدش بيقوله، بس الكل مستنيه.'],
  ['زوّدلي شطة', 'بتتقال بصوت واطي، كأنها سر بينك وبين المعلم.'],
  ['على الحساب', 'للزباين القدام بس. الدفتر عند المعلم.'],
  ['الطاسة', 'اللي الطعمية بتنزل فيها خضرا وتطلع دهبي.'],
]
const open = ref(new Set())
const flip = (i) => { const s = new Set(open.value); s.has(i) ? s.delete(i) : s.add(i); open.value = s }
</script>

<template>
  <section class="section dict">
    <p class="eyebrow">بلغة العربية</p>
    <h2 class="display h">قاموس الطابور</h2>
    <div class="cards">
      <button v-for="([w, d], i) in words" :key="w" class="card" :class="{ open: open.has(i) }" @click="flip(i)" :aria-pressed="open.has(i)">
        <span class="face front display">{{ w }}</span>
        <span class="face back">{{ d }}</span>
      </button>
    </div>
  </section>
</template>

<style scoped>
.dict { background: var(--amber); }
.h { font-size: clamp(3rem, 7vw, 6rem); color: var(--brown); margin: 8px 0 40px; }
.eyebrow { color: var(--green-deep); }
.cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 20px; }
.card { position: relative; height: 180px; background: none; perspective: 900px; }
.face { position: absolute; inset: 0; display: grid; place-items: center; padding: 20px; border-radius: 20px;
  backface-visibility: hidden; transition: transform .5s; text-align: center; }
.front { background: var(--green); color: var(--bread); font-size: 2.4rem; text-shadow: 2px 2px 0 var(--red); }
.back { background: var(--bread); color: var(--brown); transform: rotateY(180deg); font-size: 1.05rem; }
.open .front { transform: rotateY(-180deg); }
.open .back { transform: rotateY(0); }
</style>
