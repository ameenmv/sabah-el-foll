<script setup>
import { ref, computed } from 'vue'
import Asset from './Asset.vue'
const spots = [
  { id: 'lid', view: 'pot-open', title: 'الغطا', body: 'محدش يفتحه غير المعلم. وأول ما يتفتح، الطابور كله بيسكت.' },
  { id: 'ladle', view: 'pot-side', title: 'المغرفة', body: 'مغرفة واحدة = طبق. والزبون القديم بياخد مغرفة ونص.' },
  { id: 'fire', view: 'pot-front', title: 'النار الهادية', body: 'الفول بيتدمس من بالليل على نار واطية، لحد ما يدوب في البق.' },
  { id: 'top', view: 'pot-top', title: 'من فوق', body: 'ألومنيوم بيلمع من كتر المسح. القدرة دي عمرها أكبر من نص الزباين.' },
]
const active = ref(spots[2])
</script>

<template>
  <section id="pot" class="section pot">
    <div class="copy">
      <p class="eyebrow">القدرة</p>
      <h2 class="display h">تعرفها من ريحتها</h2>
      <div class="tabs" role="tablist">
        <button v-for="s in spots" :key="s.id" role="tab" :aria-selected="active.id === s.id"
          :class="{ on: active.id === s.id }" @click="active = s">{{ s.title }}</button>
      </div>
      <Transition name="fade" mode="out-in">
        <p :key="active.id" class="body">{{ active.body }}</p>
      </Transition>
    </div>
    <div class="stage">
      <Transition name="swap" mode="out-in">
        <Asset :key="active.view" :name="active.view" alt="قدرة الفول" />
      </Transition>
    </div>
  </section>
</template>

<style scoped>
.pot { background: var(--green-deep); color: var(--bread); display: grid; grid-template-columns: 1fr 1fr; gap: 6vw; align-items: center; }
.h { font-size: clamp(3rem, 7vw, 6rem); color: var(--amber); text-shadow: var(--painted); margin: 8px 0 28px; }
.tabs { display: flex; flex-wrap: wrap; gap: 10px; }
.tabs button { background: transparent; color: var(--bread); border: 2px solid #F6E7C866; padding: 6px 18px; border-radius: 999px; }
.tabs button.on { background: var(--amber); color: var(--brown); border-color: var(--amber); }
.body { margin-top: 24px; font-size: 1.25rem; max-width: 34ch; min-height: 4.5em; }
.stage { max-width: 460px; justify-self: center; width: 100%; }
.fade-enter-active, .fade-leave-active, .swap-enter-active, .swap-leave-active { transition: .25s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
.swap-enter-from { opacity: 0; transform: rotateY(-40deg) scale(.95); }
.swap-leave-to { opacity: 0; transform: rotateY(40deg) scale(.95); }
@media (max-width: 760px) { .pot { grid-template-columns: 1fr; } }
</style>
