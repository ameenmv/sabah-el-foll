import { createApp } from 'vue'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './style.css'
import App from './App.vue'

// --H: طول الشاشة بالبكسل. كروم على الآيفون بيغيّر مقاس الصفحة فعلًا لما شريطه يظهر ويختفي
// (vh و lvh بيتغيروا معاه)، فبنقيسه مرة ونثبّته، ومانغيّروش غير لو الشاشة لفّت
// أو لو بقت أطول من آخر قياس (أول مرة الشريط يستخبى).
const probe = () => {
  const d = document.createElement('div')
  d.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:100lvh;visibility:hidden;pointer-events:none'
  document.documentElement.appendChild(d)
  const h = d.offsetHeight; d.remove(); return h
}
let W = innerWidth, H = Math.max(innerHeight, probe())
const setH = () => document.documentElement.style.setProperty('--H', H + 'px')
setH()
let t
addEventListener('resize', () => {
  clearTimeout(t)
  t = setTimeout(() => {
    if (!matchMedia('(pointer: coarse)').matches) H = innerHeight // ديسكتوب: عادي
    else if (innerWidth !== W) { W = innerWidth; H = Math.max(innerHeight, probe()) }
    else if (innerHeight > H + 2) H = innerHeight
    else return
    if (H + 'px' === document.documentElement.style.getPropertyValue('--H')) return
    setH(); ScrollTrigger.refresh()
  }, 150)
})

createApp(App).mount('#app')
