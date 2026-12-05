// مشهد الطعمية 3D: طاسة زيت بتطقطق وفيها ٣ أقراص طعمية بتستوي وبتتقلب
// اللعبة (Game.vue) هي اللي ماسكة الحالة، والمشهد ده بس بيرسمها
import * as THREE from 'three'

// اللون على حسب التسوية: نية ← دهبي ← بني ← محروقة
const STOPS = [
  [0, '#7FA35A'], [0.35, '#A9A24A'], [0.5, '#E0A52A'], [0.68, '#C9821C'], [0.85, '#7A4A1C'], [1.05, '#3A2414'], [1.25, '#140C08'],
].map(([p, c]) => [p, new THREE.Color(c)])
export function cookColor(p, out) {
  for (let i = 1; i < STOPS.length; i++) {
    if (p <= STOPS[i][0]) {
      const [p0, c0] = STOPS[i - 1], [p1, c1] = STOPS[i]
      return out.copy(c0).lerp(c1, (p - p0) / (p1 - p0))
    }
  }
  return out.copy(STOPS[STOPS.length - 1][1])
}

// قرص طعمية: كورة مفلطحة وسطحها مكرمش
function falafelGeometry() {
  const g = new THREE.SphereGeometry(1, 64, 40)
  const pos = g.attributes.position, v = new THREE.Vector3()
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i)
    const n = Math.sin(v.x * 9.1 + v.z * 3.7) * Math.cos(v.y * 8.3 - v.x * 5.1) * 0.05 + Math.sin(v.z * 17 + v.y * 13) * 0.03 + Math.sin(v.x * 31 + v.y * 23 + v.z * 29) * 0.012
    v.multiplyScalar(1 + n)
    v.y *= 0.5
    pos.setXYZ(i, v.x, v.y, v.z)
  }
  g.computeVertexNormals()
  return g
}
// تكسير السطح: تكستشر نويز بيتعمل بالكود (من غير صور)
function crustTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256
  const g = c.getContext('2d'); g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256)
  for (let i = 0; i < 2600; i++) {
    const v = Math.random() * 255 | 0
    g.fillStyle = `rgba(${v},${v},${v},.5)`
    g.beginPath(); g.arc(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 3, 0, 7); g.fill()
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 2)
  return t
}

export function createFalafelScene(canvas, { count = 3 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100)
  camera.position.set(0, 14, 6.5); camera.lookAt(0, 0, 0)

  scene.add(new THREE.HemisphereLight('#FFF1D6', '#5B3A1E', 1.3))
  const sun = new THREE.DirectionalLight('#FFE2B0', 2.4); sun.position.set(-4, 10, 5); scene.add(sun)
  const oilGlow = new THREE.PointLight('#FF9E2C', 18, 12, 1.6); oilGlow.position.set(0, -0.5, 0); scene.add(oilGlow)

  const geo = falafelGeometry()
  const bump = crustTexture()
  const seedGeo = new THREE.SphereGeometry(0.06, 8, 6); seedGeo.scale(1, 0.45, 1.8)
  const seedMat = new THREE.MeshStandardMaterial({ color: '#F4E6C4', roughness: 0.6 })

  const pats = Array.from({ length: count }, () => {
    const mat = new THREE.MeshStandardMaterial({ color: '#7FA35A', roughness: 0.75, bumpMap: bump, bumpScale: 2.2, emissive: '#FF9E2C', emissiveIntensity: 0 })
    const group = new THREE.Group()
    const mesh = new THREE.Mesh(geo, mat)
    group.add(mesh)
    // سمسم على الوش
    const seeds = new THREE.InstancedMesh(seedGeo, seedMat, 14), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler()
    for (let i = 0; i < 14; i++) {
      const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 0.75
      e.set(0, Math.random() * 3, 0); q.setFromEuler(e)
      m.compose(new THREE.Vector3(Math.cos(a) * r, 0.5 * Math.sqrt(1 - r * r) + 0.01, Math.sin(a) * r), q, new THREE.Vector3(1, 1, 1))
      seeds.setMatrixAt(i, m)
    }
    mesh.add(seeds)
    scene.add(group)
    return { group, mesh, mat, home: new THREE.Vector3(), shown: 0, anim: null, shake: 0 }
  })

  // فقاقيع الزيت حوالين كل قرص (أكتر ما يستوي، أكتر ما يطقطق)
  const BUB = 90
  const bubGeo = new THREE.SphereGeometry(0.07, 8, 6)
  const bubMat = new THREE.MeshStandardMaterial({ color: '#FFE08A', transparent: true, opacity: 0.55, roughness: 0.1, metalness: 0.2 })
  const bubbles = new THREE.InstancedMesh(bubGeo, bubMat, BUB)
  const bubState = Array.from({ length: BUB }, () => ({ owner: 0, a: 0, r: 0, life: 1, max: 1 }))
  scene.add(bubbles)

  // دخان للمحروقة
  const SMK = 30
  const puffTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64
    const g = c.getContext('2d'), grd = g.createRadialGradient(32, 32, 0, 32, 32, 32)
    grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(0.5, 'rgba(255,255,255,.45)'); grd.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = grd; g.fillRect(0, 0, 64, 64)
    return new THREE.CanvasTexture(c)
  })()
  const smokeMat = new THREE.SpriteMaterial({ map: puffTex, color: '#3a3a3a', transparent: true, opacity: 0, depthWrite: false })
  const smoke = Array.from({ length: SMK }, () => {
    const s = new THREE.Sprite(smokeMat.clone()); s.visible = false; scene.add(s); return { s, life: 0, max: 1, v: new THREE.Vector3() }
  })
  let smokeI = 0
  function puff(pos, color = '#3a3a3a', n = 3) {
    for (let k = 0; k < n; k++) {
      const p = smoke[smokeI++ % SMK]
      p.s.visible = true; p.life = 0; p.max = 1 + Math.random() * 0.8
      p.s.material.color.set(color)
      p.s.position.copy(pos).add(new THREE.Vector3((Math.random() - 0.5) * 0.8, 0.4, (Math.random() - 0.5) * 0.8))
      p.v.set((Math.random() - 0.5) * 0.4, 1.4 + Math.random(), (Math.random() - 0.5) * 0.4)
    }
  }

  let width = 1, height = 1, scale = 1
  function resize(w, h) {
    width = w; height = h
    renderer.setSize(w, h, false)
    camera.aspect = w / h; camera.updateProjectionMatrix()
  }
  // مكان كل قرص بيتحسب من مكان الزرار بتاعه في الصفحة، عشان الضغط والرسم يبقوا على نفس النقطة
  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3()
  function placeFromScreen(i, nx, ny, sizePx) {
    ray.setFromCamera(new THREE.Vector2(nx * 2 - 1, -(ny * 2 - 1)), camera)
    ray.ray.intersectPlane(plane, hit)
    pats[i].home.copy(hit)
    // حجم القرص على قد الزرار تقريبًا
    const dist = camera.position.distanceTo(hit)
    const worldH = 2 * dist * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
    scale = (sizePx / height) * worldH * 0.5
  }

  // انيميشن القلب: القرص بينط ويلف ويطير (لو دهبي) أو يقع (لو بايظ)
  function flip(i, kind) {
    const p = pats[i]
    p.anim = { t: 0, kind, color: p.mat.color.clone() }
    if (kind === 'burnt') puff(p.group.position, '#2a2a2a', 6)
    if (kind === 'golden') puff(p.group.position, '#FFE7A8', 4)
  }

  const tmpC = new THREE.Color(), m4 = new THREE.Matrix4(), v3 = new THREE.Vector3(), q4 = new THREE.Quaternion(), s3 = new THREE.Vector3()
  let last = performance.now(), raf = 0, getState = () => [], running = false
  function frame(now) {
    raf = requestAnimationFrame(frame)
    const dt = Math.min((now - last) / 1000, 0.05); last = now
    const state = getState()
    const tsec = now / 1000

    pats.forEach((p, i) => {
      const st = state[i] || { p: 0, wait: 1, playing: false }
      const visible = !st.playing || st.wait <= 0
      if (p.anim) {
        p.anim.t += dt
        const k = Math.min(p.anim.t / 0.7, 1)
        p.mat.color.copy(p.anim.color)
        const up = Math.sin(k * Math.PI) * 3.2
        p.group.position.set(p.home.x, up, p.home.z)
        p.group.rotation.x = k * Math.PI * (p.anim.kind === 'golden' ? 2 : 1)
        const s = p.anim.kind === 'golden' ? 1 - k * k : 1 - k * 0.6
        p.group.scale.setScalar(scale * Math.max(s, 0.001))
        if (k >= 1) { p.anim = null; p.shown = 0; p.group.rotation.x = 0 }
        return
      }
      p.shown += ((visible ? 1 : 0) - p.shown) * Math.min(dt * 10, 1)
      const pop = p.shown < 0.99 ? 1 + Math.sin(p.shown * Math.PI) * 0.25 : 1
      p.group.scale.setScalar(scale * p.shown * pop)
      cookColor(Math.min(st.p, 1.25), tmpC); p.mat.color.copy(tmpC)
      // لمعة دهبي لما يبقى في الوقت المظبوط
      const golden = st.p >= 0.45 && st.p < 0.72
      p.mat.emissiveIntensity += ((golden ? 0.35 + Math.sin(tsec * 8) * 0.12 : 0) - p.mat.emissiveIntensity) * Math.min(dt * 8, 1)
      p.mat.roughness = 0.75 - Math.min(st.p, 1) * 0.3
      // بيتهز في الزيت، وبيرتعش لو قرّب يتحرق
      const jit = st.p > 0.95 ? 0.06 : 0.015
      p.group.position.set(p.home.x + Math.sin(tsec * 23 + i) * jit, Math.sin(tsec * 3 + i * 2) * 0.03, p.home.z + Math.cos(tsec * 19 + i) * jit)
      p.group.rotation.set(Math.sin(tsec * 1.3 + i) * 0.05, i * 1.7 + tsec * 0.1, Math.cos(tsec * 1.1 + i) * 0.05)
      if (st.playing && st.p > 1 && Math.random() < dt * 6) puff(p.group.position, '#2a2a2a', 1)
      p.heat = visible && st.playing ? 0.35 + Math.min(st.p, 1) : 0.2
    })

    // الفقاقيع
    bubState.forEach((b, j) => {
      b.life += dt
      if (b.life >= b.max) {
        const owner = j % pats.length, p = pats[owner]
        if (Math.random() > (p.heat || 0.2)) { b.life = b.max - 0.01; m4.makeScale(0, 0, 0); bubbles.setMatrixAt(j, m4); return }
        b.owner = owner; b.a = Math.random() * Math.PI * 2; b.r = 1.05 + Math.random() * 0.5; b.life = 0; b.max = 0.3 + Math.random() * 0.5
      }
      const p = pats[b.owner], k = b.life / b.max
      v3.set(p.home.x + Math.cos(b.a) * b.r * scale, 0.02, p.home.z + Math.sin(b.a) * b.r * scale)
      s3.setScalar(scale * (0.4 + Math.sin(k * Math.PI) * 0.9))
      m4.compose(v3, q4, s3); bubbles.setMatrixAt(j, m4)
    })
    bubbles.instanceMatrix.needsUpdate = true
    oilGlow.intensity = 14 + Math.sin(tsec * 11) * 3

    smoke.forEach((p) => {
      if (!p.s.visible) return
      p.life += dt
      const k = p.life / p.max
      if (k >= 1) { p.s.visible = false; return }
      p.s.position.addScaledVector(p.v, dt)
      p.s.scale.setScalar(scale * (0.6 + k * 2.2))
      p.s.material.opacity = Math.sin(k * Math.PI) * 0.5
    })

    renderer.render(scene, camera)
  }

  return {
    resize, placeFromScreen, flip,
    bind(fn) { getState = fn },
    start() { if (!running) { running = true; last = performance.now(); raf = requestAnimationFrame(frame) } },
    stop() { running = false; cancelAnimationFrame(raf) },
    dispose() { cancelAnimationFrame(raf); renderer.dispose(); geo.dispose(); bump.dispose() },
  }
}
