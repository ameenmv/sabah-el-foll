# صباح الفل · الشارع المصري ١

الحلقة الأولى من سلسلة **«الشارع المصري»**: موقع تفاعلي بيحكي حكاية عربية الفول المصرية، وفيه لعبة **اقلب الطعمية**.

## التشغيل
```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # النسخة النهائية في dist/
```

## الستاك
Vue 3 + Vite · GSAP + ScrollTrigger · Lenis · sharp (ضغط الصور)

## الهيكل
```
src/components/
  Hero.vue        صباح الفل (لمبات الكهرمان + العربية)
  Story.vue       الطابور (النص بيتلوّن مع السكرول)
  Pot.vue         القدرة (٤ زوايا)
  Orders.vue      تاخده إزاي؟ (الأطباق بتتملي)
  Dictionary.vue  قاموس الطابور (كروت بتتقلب)
  Game.vue        لعبة اقلب الطعمية + كارت النتيجة
  Ending.vue      بكرة الصبح، نفس المكان
  Asset.vue       بيعرض الصورة، ولو ناقصة بيعرض مربع مكتوب فيه اسمها
assets-src/       الصور الأصلية PNG (من ChatGPT)
public/img/       الصور المضغوطة WebP (بتتعمل بـ npm run images)
```

## الصور
1. حط الـ PNG الجديدة في `assets-src/` بالاسم المطلوب.
2. شغّل `npm run images`، وهي هتطلّع WebP مضغوطة في `public/img/`.

الصور معمولة بـ ChatGPT (GPT Image). البرومبتات في ريبو [frontend-design](https://github.com/ameenmv/frontend-design/blob/main/docs/image-prompts-01-foul-cart.md).

---
مشروع شخصي، مستوحى من عربيات الفول في كل شارع مصري.

## النشر (لسه ما اتعملش)
- الهدف: مشروع Vercel باسم **sabahelfoll** ← `sabahelfoll.vercel.app`، ومربوط بالريبو ده (Framework: Vite، والـ Build: `npm run build`، والـ Output: `dist`).
- السجل الكامل والخطوات الجاية: [frontend-design/docs/SESSION-LOG.md](https://github.com/ameenmv/frontend-design/blob/main/docs/SESSION-LOG.md)
