<script setup>
// يعرض الصورة من public/img لو موجودة، ولو لسه ما اتعملتش يعرض مكان مؤقت باسمها
import { ref } from 'vue'
const props = defineProps({ name: String, alt: { type: String, default: '' }, ratio: { type: String, default: '1/1' } })
const missing = ref(false)
</script>

<template>
  <img v-if="!missing" :src="`/img/${props.name}.webp`" :alt="alt" @error="missing = true" draggable="false" />
  <div v-else class="ph" :style="{ aspectRatio: ratio }" role="img" :aria-label="alt">
    <span>{{ props.name }}.png</span>
  </div>
</template>

<style scoped>
.ph {
  width: 100%; display: grid; place-items: center; border-radius: 24px;
  background: repeating-linear-gradient(45deg, #ffffff22 0 12px, #00000010 12px 24px);
  border: 2px dashed currentColor; opacity: .7; font-size: .8rem; direction: ltr;
}
</style>
