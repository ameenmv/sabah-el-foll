// ساندوتش طعمية مصري 3D: نص رغيف بلدي مفتوح جيب، والحشو طالع من فوق.
// مع السكرول: الرغيف بيتفتح نصين، والحشو بيطلع لفوق طبقة طبقة، وبعدين يتقفل ويتلف في ورق جرايد.
// السكشن بيبعت p (من ٠ لـ ١) والمشهد بيحسب كل حاجة منه.
import * as THREE from 'three'
import { makeRenderer } from './renderer.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const clamp01 = (x) => Math.min(1, Math.max(0, x))
export const ss = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t) }

function canvasTex(w, h, draw, repeat = [1, 1]) {
  const c = document.createElement('canvas'); c.width = w; c.height = h
  draw(c.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat)
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4
  return t
}
// قشرة العيش البلدي: لون دهبي، بقع تحميص، ونخالة
const breadTex = () => canvasTex(1024, 512, (g, w, h) => {
  g.fillStyle = '#D9A86A'; g.fillRect(0, 0, w, h)
  for (let i = 0; i < 160; i++) {
    const x = Math.random() * w, y = Math.random() * h, r = 8 + Math.random() * 40
    const s = g.createRadialGradient(x, y, 0, x, y, r), dark = Math.random() < 0.35
    s.addColorStop(0, dark ? 'rgba(92,48,16,.75)' : 'rgba(238,200,140,.55)'); s.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = s; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill()
  }
  for (let i = 0; i < 9000; i++) {
    const k = Math.random()
    g.fillStyle = k < 0.45 ? 'rgba(250,232,196,.6)' : k < 0.8 ? 'rgba(160,104,52,.5)' : 'rgba(110,64,26,.55)'
    g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 1 + Math.random() * 2)
  }
}, [2, 1])
const crumbTex = () => canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#C9A36C'; g.fillRect(0, 0, w, h)
  for (let i = 0; i < 6000; i++) { g.fillStyle = Math.random() < 0.5 ? 'rgba(232,206,160,.55)' : 'rgba(150,110,62,.45)'; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 0.5 + Math.random() * 2.2, 0, 7); g.fill() }
}, [2, 2])
const speckle = (base, dots, n = 3000, rep = [2, 2]) => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h)
  for (let i = 0; i < n; i++) { g.fillStyle = dots[i % dots.length]; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 0.6 + Math.random() * 2.6, 0, 7); g.fill() }
}, rep)
// ورق الجرايد: عمدان وسطور من غير أي كتابة
const paperTex = () => canvasTex(1024, 512, (g, w, h) => {
  g.fillStyle = '#EFE8DA'; g.fillRect(0, 0, w, h)
  g.fillStyle = '#2E2A26'; g.fillRect(30, 24, w - 60, 40)
  const cols = 6, cw = (w - 60) / cols
  for (let c = 0; c < cols; c++) for (let y = 84; y < h - 20; y += 12) {
    if (Math.random() < 0.05) { g.fillStyle = '#9A9286'; g.fillRect(30 + c * cw + 6, y, cw - 12, 54); y += 60; continue }
    g.fillStyle = `rgba(55,50,44,${0.3 + Math.random() * 0.25})`; g.fillRect(30 + c * cw + 6, y, (cw - 12) * (0.65 + Math.random() * 0.35), 5)
  }
}, [1.4, 1])

export function createSandwichScene(canvas) {
  const renderer = makeRenderer(canvas)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.1

  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environmentIntensity = 0.5

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100)
  const key = new THREE.DirectionalLight('#FFE6C2', 2.8); key.position.set(-5, 6, 6); scene.add(key)
  const fill = new THREE.DirectionalLight('#FFD9A8', 0.7); fill.position.set(5, 1, 4); scene.add(fill)
  const rim = new THREE.DirectionalLight('#BFD6FF', 2.4); rim.position.set(3, 5, -7); scene.add(rim)
  scene.add(new THREE.HemisphereLight('#FFF3E0', '#3A2616', 0.45))

  const R = 1.75, T = 0.4 // نص قطر الرغيف، ونص تخنه
  const root = new THREE.Group(); scene.add(root)

  // ---- نص الرغيف: نص كورة مفلطحة مقسومة، فاتحة من فوق زي الجيب ----
  const bTex = breadTex(), cTex = crumbTex()
  const crust = new THREE.MeshPhysicalMaterial({ map: bTex, bumpMap: bTex, bumpScale: 2.2, roughness: 0.82, sheen: 1, sheenColor: new THREE.Color('#FFDDAA'), sheenRoughness: 0.55, side: THREE.FrontSide })
  const crumb = new THREE.MeshStandardMaterial({ map: cTex, bumpMap: cTex, bumpScale: 1.5, roughness: 0.95, side: THREE.BackSide, envMapIntensity: 0.4 })
  const halfGeo = (phi0) => {
    const g = new THREE.SphereGeometry(1, 96, 48, phi0, Math.PI, Math.PI / 2, Math.PI / 2)
    const pa = g.attributes.position, v = new THREE.Vector3()
    for (let i = 0; i < pa.count; i++) {
      v.fromBufferAttribute(pa, i)
      const n = 1 + Math.sin(v.x * 9 + v.y * 4) * 0.012 + Math.sin(v.x * 23 - v.y * 17) * 0.006
      pa.setXYZ(i, v.x * R * n, v.y * R * 0.9 * n, v.z * T * (1 + Math.sin(v.x * 5) * 0.06))
    }
    g.computeVertexNormals(); return g
  }
  // حرف الفتحة: تخن العيش اللي بيبان من فوق
  const rimGeo = (front) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 33 }, (_, i) => {
    const a = (i / 32) * Math.PI
    return new THREE.Vector3(-Math.cos(a) * R * 0.995, Math.sin(i * 1.7) * 0.012, (front ? 1 : -1) * Math.sin(a) * T * 0.98)
  })), 64, 0.035, 8)
  const makeHalf = (front) => {
    const g = new THREE.Group(), geo = halfGeo(front ? 0 : Math.PI)
    g.add(new THREE.Mesh(geo, crust), new THREE.Mesh(geo, crumb), new THREE.Mesh(rimGeo(front), new THREE.MeshStandardMaterial({ map: cTex, roughness: 0.95 })))
    root.add(g); return g
  }
  const breadFront = makeHalf(true), breadBack = makeHalf(false)

  // ---- الحشو: كل طبقة group مكانها جوه الجيب، وبتطلع لفوق لما يتفكّك ----
  const layers = []
  const layer = (y, up) => { const g = new THREE.Group(); g.position.y = y; root.add(g); layers.push({ g, y, up }); return g }

  // بتنجان مقلي: شرايح واقفة، قشرها موف غامق ووشها دهبي
  const egg = layer(-0.92, 0.95)
  const eggSkin = new THREE.MeshPhysicalMaterial({ color: '#2A1030', roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.12 })
  const eggFace = new THREE.MeshPhysicalMaterial({ map: speckle('#93602A', ['#6A3D16', '#B98443', '#4E2A0E', '#C9934E'], 3400), roughness: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.3 })
  ;[-0.55, 0, 0.55].forEach((x, i) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.4, 0.08, 48), [eggSkin, eggFace, eggFace])
    m.rotation.set(Math.PI / 2 + (i - 1) * 0.08, 0, (i - 1) * 0.25); m.position.set(x, 0, (i - 1) * 0.05); egg.add(m)
  })

  // الطعمية: أقراص واقفة، قشرة بنية خشنة وسمسم، والقرص اللي في النص بيتقسم ويبيّن الأخضر
  const fal = layer(-0.42, 1.85)
  const crustT = speckle('#6E3510', ['#4A220A', '#9A5420', '#2E1405', '#B8742E', '#7E4316'], 5000, [3, 2])
  const falCrust = new THREE.MeshStandardMaterial({ map: crustT, bumpMap: crustT, bumpScale: 4, roughness: 0.85 })
  const falIn = new THREE.MeshStandardMaterial({ map: speckle('#5F8A2C', ['#3E6216', '#86B24A', '#B9D27A', '#2B4A0E', '#D8C27A'], 3200), roughness: 0.9, side: THREE.DoubleSide })
  const sesameMat = new THREE.MeshStandardMaterial({ color: '#F2E3C0', roughness: 0.45 })
  const disc = () => {
    const g = new THREE.SphereGeometry(0.4, 48, 32); const pa = g.attributes.position, v = new THREE.Vector3()
    for (let i = 0; i < pa.count; i++) { v.fromBufferAttribute(pa, i); const n = 1 + Math.sin(v.x * 30 + v.y * 21) * 0.02 + Math.sin(v.z * 40) * 0.015; pa.setXYZ(i, v.x * n, v.y * n, v.z * 0.55 * n) }
    g.computeVertexNormals(); return g
  }
  const seeds = (mesh, z) => {
    for (let k = 0; k < 9; k++) {
      const s = new THREE.Mesh(new THREE.SphereGeometry(0.026, 6, 4), sesameMat), a = Math.random() * Math.PI * 2, r = Math.random() * 0.28
      s.scale.set(1, 1.9, 0.45); s.position.set(Math.cos(a) * r, Math.sin(a) * r, z); s.rotation.z = Math.random() * 3; mesh.add(s)
    }
  }
  ;[-0.82, 0.82].forEach((x) => { const m = new THREE.Mesh(disc(), falCrust); m.position.x = x; seeds(m, 0.2); fal.add(m) })
  // القرص المقسوم: نصين، كل نص قشرة ووش مقطوع أخضر ناحية القطع
  const halves = [1, -1].map((s) => {
    const g = new THREE.Group()
    // النص اليمين (x موجب) = phi من π/2 لـ 3π/2، والوش المقطوع بيبص ناحية النص التاني
    const shell = new THREE.Mesh(new THREE.SphereGeometry(0.4, 48, 32, s > 0 ? Math.PI / 2 : -Math.PI / 2, Math.PI), falCrust); shell.scale.z = 0.55
    const cut = new THREE.Mesh(new THREE.CircleGeometry(0.4, 48), falIn); cut.rotation.y = -s * Math.PI / 2; cut.scale.set(1, 1, 1); cut.scale.x = 0.55
    g.add(shell, cut); fal.add(g); return { g, s }
  })

  // بطاطس: صوابع واقفة طالعة من الجيب
  const fries = layer(-0.05, 2.65)
  const fryMat = new THREE.MeshStandardMaterial({ map: speckle('#E2AE4C', ['#C88B2C', '#F3D07C', '#A86E22'], 1500), roughness: 0.55 })
  for (let i = 0; i < 11; i++) {
    const f = new THREE.Mesh(new RoundedBoxGeometry(0.12, 0.5 + Math.random() * 0.25, 0.12, 2, 0.035), fryMat)
    f.position.set(-1.0 + i * 0.2 + (Math.random() - 0.5) * 0.08, (Math.random() - 0.5) * 0.15, (Math.random() - 0.5) * 0.3)
    f.rotation.set((Math.random() - 0.5) * 0.6, Math.random() * 3, (i % 2 ? 1 : -1) * (0.5 + Math.random() * 0.6)); fries.add(f)
  }

  // السلطة: مكعبات طماطم وخيار مدوّرة، وورق جرجير
  const salad = layer(0.12, 3.4)
  const cube = new RoundedBoxGeometry(0.17, 0.15, 0.17, 2, 0.04)
  const tomato = new THREE.MeshPhysicalMaterial({ color: '#C92A1A', roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.12, sheen: 0.4, sheenColor: new THREE.Color('#FF8A6A') })
  const cucumber = new THREE.MeshPhysicalMaterial({ color: '#9BC45F', roughness: 0.35, clearcoat: 0.7 })
  const leaf = new THREE.MeshStandardMaterial({ color: '#2E7A22', roughness: 0.55, side: THREE.DoubleSide })
  const scatter = (geo, mat, n, sx, sz, sy) => {
    const im = new THREE.InstancedMesh(geo, mat, n), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3()
    for (let i = 0; i < n; i++) {
      e.set(Math.random() * 3, Math.random() * 3, Math.random() * 3); q.setFromEuler(e); const k = 0.75 + Math.random() * 0.45
      im.setMatrixAt(i, m.compose(p.set((Math.random() - 0.5) * sx, Math.random() * sy, (Math.random() - 0.5) * sz), q, s.set(k, k, k)))
    }
    return im
  }
  salad.add(scatter(cube, tomato, 34, 2.5, 0.55, 0.28), scatter(cube, cucumber, 24, 2.5, 0.55, 0.28))
  const leafGeo = new THREE.PlaneGeometry(0.16, 0.42, 1, 4)
  { const pa = leafGeo.attributes.position; for (let i = 0; i < pa.count; i++) pa.setZ(i, Math.sin(pa.getY(i) * 9) * 0.03); leafGeo.computeVertexNormals() }
  salad.add(scatter(leafGeo, leaf, 30, 2.6, 0.5, 0.45))

  // الطحينة: خطوط كريمي لامعة، ونقط بتنقّط
  const tah = layer(0.42, 4.05)
  const tahMat = new THREE.MeshPhysicalMaterial({ color: '#C9AC78', roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.1, sheen: 0.6, sheenColor: new THREE.Color('#FFF1D2') })
  for (let k = 0; k < 2; k++) {
    const pts = Array.from({ length: 10 }, (_, i) => { const t = i / 9; return new THREE.Vector3(-1.2 + t * 2.4, Math.sin(t * 5 + k) * 0.06, (k ? 0.12 : -0.12) + Math.sin(t * 6 + k * 2) * 0.16) })
    tah.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.1, 16), tahMat))
    for (let d = 0; d < 2; d++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), tahMat); b.scale.set(1, 1.5, 1); b.position.set(-1 + Math.random() * 2, -0.08, Math.sin(k) * 0.2); tah.add(b) }
  }

  // ---- ورق الجرايد: كُم ملفوف حوالين نص الرغيف من تحت ----
  const paperGeo = new THREE.SphereGeometry(1, 96, 24, 0, Math.PI * 2, Math.PI / 2 + 0.38, Math.PI / 2 - 0.38)
  {
    const pa = paperGeo.attributes.position, v = new THREE.Vector3()
    for (let i = 0; i < pa.count; i++) {
      v.fromBufferAttribute(pa, i); const a = Math.atan2(v.z, v.x)
      const n = 1 + Math.sin(a * 19 + v.y * 7) * 0.02 + Math.sin(a * 43) * 0.01
      pa.setXYZ(i, v.x * R * 1.06 * n, v.y * R * 0.93 + (v.y > -0.45 ? Math.sin(a * 6) * 0.08 : 0), v.z * T * 1.45 * n)
    }
    paperGeo.computeVertexNormals()
  }
  const paper = new THREE.Mesh(paperGeo, new THREE.MeshStandardMaterial({ map: paperTex(), roughness: 0.92, side: THREE.DoubleSide, transparent: true, emissive: '#5A5248', emissiveIntensity: 0.5 }))
  root.add(paper)

  // فتافيت سايبة في الهوا
  const N = 120, pos = new Float32Array(N * 3)
  for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - 0.5) * 10; pos[i * 3 + 1] = (Math.random() - 0.35) * 9; pos[i * 3 + 2] = (Math.random() - 0.5) * 6 }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  const dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: '#E9CF9F', size: 0.03, transparent: true, opacity: 0.45, depthWrite: false }))
  scene.add(dust)

  // ---- الحركة ----
  let w = 1, h = 1, target = 0, p = 0, mx = 0, my = 0, tmx = 0, tmy = 0, raf = 0, last = performance.now(), running = false
  const tanH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
  // كل اسم مربوط بنقطة على الطبقة بتاعته
  const ANCHOR = { bread: [breadFront, new THREE.Vector3(0.9, -0.85, 0.3)], eggplant: [egg, new THREE.Vector3(0.55, 0, 0)], falafel: [fal, new THREE.Vector3(-0.82, 0, 0.2)],
    fries: [fries, new THREE.Vector3(0.6, 0.1, 0)], salad: [salad, new THREE.Vector3(-0.8, 0.15, 0)], tahini: [tah, new THREE.Vector3(0.7, 0, 0)] }
  const IDS = Object.keys(ANCHOR)
  const out = IDS.map((id) => ({ id, x: 0, y: 0 }))
  const tmp = new THREE.Vector3()
  let onFrame = null

  function resize(W, H) { w = W; h = H; renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix() }

  function frame(now) {
    raf = requestAnimationFrame(frame)
    const dt = Math.min((now - last) / 1000, 0.1); last = now
    const t = now / 1000
    // بيلحق السكرول بسرعة، ولو قرّب جدًا يقفل عليه على طول
    p += (target - p) * Math.min(1, dt * 9); if (Math.abs(target - p) < 0.001) p = target
    mx += (tmx - mx) * 0.05; my += (tmy - my) * 0.05

    const open = ss(0.12, 0.42, p) * (1 - ss(0.7, 0.82, p))
    const slam = p > 0.8 && p < 0.88 ? Math.sin(((p - 0.8) / 0.08) * Math.PI) : 0
    const wrap = ss(0.84, 0.93, p)
    const orbit = ss(0.4, 0.7, p) * (1 - ss(0.72, 0.85, p))

    // الرغيف بيتفتح: كل نص بيروح ناحية وبيميل
    // الرغيف بيتفتح زي الكتاب: كل نص بيروح ناحية ويلف عشان قشرته تبص للكاميرا
    breadFront.position.set(-open * 2.1, -open * 0.55, open * 0.5); breadFront.rotation.set(open * 0.15, open * 0.75, -open * 0.12)
    breadBack.position.set(open * 1.8, -open * 0.15, open * 0.1); breadBack.rotation.set(open * 0.15, open * (Math.PI + 0.75), -open * 0.12)
    // الحشو بيطلع لفوق طبقة طبقة، وبيتمايل في الهوا
    layers.forEach((L, i) => {
      const k = clamp01(open * 1.3 - i * 0.06)
      L.g.position.set(Math.sin(t * 0.7 + i) * 0.04 * k, L.y + (L.up - L.y) * k + Math.sin(t * 1.3 + i * 1.7) * 0.05 * k, 0)
      L.g.rotation.set(0.18 * k, Math.sin(t * 0.5 + i) * 0.12 * k, (i % 2 ? 1 : -1) * 0.05 * k)
    })
    // الطعمية المقسومة بتفتح وتبيّن الأخضر
    halves.forEach(({ g, s }) => { g.position.x = s * open * 0.22; g.rotation.y = s * open * 0.55 })

    root.scale.set(1 + slam * 0.06, 1 - slam * 0.1, 1 + slam * 0.06)
    root.rotation.y = Math.sin(t * 0.35) * 0.12 * (1 - open)

    paper.position.y = -(1 - wrap) * 2.2
    paper.scale.setScalar(1 + (1 - wrap) * 0.25)
    paper.material.opacity = wrap
    paper.visible = wrap > 0.01

    // الكاميرا: بتبعد على قد طول الحشو، وبتلف حوالين الطبقات
    const top = 0.7 + open * 3.9, bottom = -R * 0.9 - open * 1.1
    const narrow = camera.aspect < 0.9
    const fracH = narrow ? 0.56 : 0.8, fracW = narrow ? 0.6 : 0.36
    const dist = Math.max((top - bottom + 0.8) / (2 * tanH * fracH), (2 * R + 0.6 + open * 3.2) / (2 * tanH * camera.aspect * (fracW + open * 0.22)))
    const az = THREE.MathUtils.degToRad(18 + open * 22 + orbit * 40 + mx * 10)
    const el = THREE.MathUtils.degToRad(10 + open * 10 - my * 6)
    const cy = (top + bottom) / 2
    camera.position.set(Math.sin(az) * Math.cos(el) * dist, cy + Math.sin(el) * dist, Math.cos(az) * Math.cos(el) * dist)
    camera.lookAt(0, cy, 0)
    dust.rotation.y = t * 0.025

    renderer.render(scene, camera)

    IDS.forEach((id, i) => {
      const [g, off] = ANCHOR[id]; g.updateWorldMatrix(true, false)
      tmp.copy(off).applyMatrix4(g.matrixWorld).project(camera)
      out[i].x = (tmp.x * 0.5 + 0.5) * w; out[i].y = (-tmp.y * 0.5 + 0.5) * h
    })
    onFrame?.(out, p)
  }

  return {
    resize,
    progress(v) { target = v },
    pointer(x, y) { tmx = x; tmy = y },
    onFrame(fn) { onFrame = fn },
    start() { if (!running) { running = true; last = performance.now(); raf = requestAnimationFrame(frame) } },
    stop() { running = false; cancelAnimationFrame(raf) },
    dispose() { cancelAnimationFrame(raf); renderer.dispose(); pmrem.dispose() },
  }
}
