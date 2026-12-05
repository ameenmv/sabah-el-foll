<script setup>
import { ref } from 'vue'
import Asset from './Asset.vue'
const plates = [
  { id: 'plate-oil', name: 'بالزيت الحار', note: 'الكلاسيك. كمون وزيت وشطة.' },
  { id: 'plate-tahini', name: 'بالطحينة', note: 'للي بيحب يدلّع نفسه الصبح.' },
  { id: 'plate-egg', name: 'بالبيض', note: 'فطار تقيل يكفّي لحد العصر.' },
  { id: 'plate-alex', name: 'إسكندراني', note: 'طماطم وفلفل وبصل. ريحة البحر.' },
]
const filled = ref(new Set())
const fill = (id) => { filled.value = new Set(filled.value).add(id) }
</script>

<template>
  <section class="section orders">
    <p class="eyebrow">الطلب</p>
    <h2 class="display h">تاخده إزاي؟</h2>
    <div class="grid">
      <button v-for="p in plates" :key="p.id" class="plate" :class="{ full: filled.has(p.id) }" @click="fill(p.id)">
        <div class="img">
          <Asset class="empty" name="plate-empty" alt="" />
          <Asset class="food" :name="p.id" :alt="p.name" />
        </div>
        <strong class="display">{{ p.name }}</strong>
        <span>{{ filled.has(p.id) ? p.note : 'دوس عشان تغرف' }}</span>
      </button>
    </div>
  </section>
</template>

<style scoped>
.h { font-size: clamp(3rem, 7vw, 6rem); color: var(--green); margin: 8px 0 40px; }
.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 28px; }
.plate { background: none; color: var(--brown); text-align: center; display: grid; gap: 6px; justify-items: center; }
.img { position: relative; width: 100%; max-width: 240px; }
.food { position: absolute; inset: 0; clip-path: circle(0% at 50% 50%); transition: clip-path .6s cubic-bezier(.2,.9,.3,1.2); }
.full .food { clip-path: circle(75% at 50% 50%); }
.plate strong { font-size: 2rem; color: var(--red); }
.plate:hover .img { transform: rotate(-4deg); transition: .2s; }
</style>
