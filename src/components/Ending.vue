<script setup>
import Asset from './Asset.vue'
</script>

<template>
  <footer class="section end">
    <div class="cart"><Asset name="cart-night" alt="عربية الفول بالليل" ratio="3/2" /></div>
    <h2 class="display h">بكرة الصبح،<br />نفس المكان.</h2>
    <a href="#game" class="btn">العب تاني</a>
    <p class="note">الحلقة ١ من «الشارع المصري». مشروع شخصي، مستوحى من عربيات الفول في كل شارع مصري.</p>
  </footer>
</template>

<style scoped>
.end { background: #07170F; color: var(--bread); text-align: center; display: grid; justify-items: center; gap: 28px; }
.cart { width: min(520px, 86vw); color: var(--amber); filter: drop-shadow(0 0 60px #FFC72C44); }
.h { font-size: clamp(3rem, 8vw, 6.5rem); color: var(--amber); }
.note { opacity: .6; font-size: .9rem; max-width: 46ch; }
</style>
