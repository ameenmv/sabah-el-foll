// رندرر مشترك للمشاهد الـ 3D: دقة على قد الجهاز، ولو الـ GPU وقع بنقول للكومبوننت يرجع للصور
import * as THREE from 'three'

export function makeRenderer(canvas) {
  const coarse = matchMedia('(pointer: coarse)').matches
  const dpr = Math.min(devicePixelRatio, coarse ? 1.5 : 1.75)
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: dpr < 1.5, powerPreference: 'high-performance' })
  renderer.setPixelRatio(dpr)
  return renderer
}

// cb بيتنده لو المتصفح سحب الـ WebGL context (بيحصل على الموبايل لما الذاكرة تقل)
export function onLost(canvas, cb) {
  const h = (e) => { e.preventDefault(); cb() }
  canvas.addEventListener('webglcontextlost', h, { once: true })
  return () => canvas.removeEventListener('webglcontextlost', h)
}
