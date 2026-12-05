// يحوّل الصور الأصلية (PNG) من assets-src/ لـ WebP مضغوطة في public/img/
// التشغيل: npm run images
import sharp from 'sharp'
import { readdir, mkdir } from 'node:fs/promises'

const SRC = 'assets-src', OUT = 'public/img'
// أقصى عرض لكل نوع صورة حسب حجمها على الشاشة
const sizeFor = (f) => (f.startsWith('street') || f.startsWith('st-')) ? 2000 : (f.startsWith('bread') || f.startsWith('sandwich')) ? 420 : f.startsWith('taameya') ? 360 : f.startsWith('plate') ? 560 : f.startsWith('customer') ? 480 : 1200
await mkdir(OUT, { recursive: true })
for (const f of (await readdir(SRC)).filter((f) => f.endsWith('.png'))) {
  const info = await sharp(`${SRC}/${f}`)
    .resize({ width: sizeFor(f), height: sizeFor(f), fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 82, alphaQuality: 90, effort: 5 })
    .toFile(`${OUT}/${f.replace(/\.png$/, '.webp')}`)
  console.log(f.padEnd(24), `${Math.round(info.size / 1024)} KB`)
  // نسخة موبايل للصور العريضة (بتتطلب بـ srcset)
  if (sizeFor(f) > 1200) {
    const m = await sharp(`${SRC}/${f}`).resize({ width: 1000, withoutEnlargement: true }).webp({ quality: 80, alphaQuality: 88, effort: 5 })
      .toFile(`${OUT}/${f.replace(/\.png$/, '-m.webp')}`)
    console.log(' └ mobile'.padEnd(24), `${Math.round(m.size / 1024)} KB`)
  }
}
