// قدرة الفول 3D، متبنية بالكود (من غير موديل):
// جسم ألومنيوم مصقول، غطا، ودان، مغرفة، فول جوه، نار تحت، وبخار.
// السكشن بيحرّك "params" مع السكرول، والمشهد بيقرأها كل فريم.
import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

const V = (x, y) => new THREE.Vector2(x, y)

function puffTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128
  const g = c.getContext('2d'), grd = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(0.45, 'rgba(255,255,255,.35)'); grd.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = grd; g.fillRect(0, 0, 128, 128)
  return new THREE.CanvasTexture(c)
}
// خطوط الصنفرة الدايرية بتاعة الألومنيوم (بتدّي اللمعة شكلها)
function brushedTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 64
  const g = c.getContext('2d'); g.fillStyle = '#888'; g.fillRect(0, 0, 512, 64)
  for (let i = 0; i < 900; i++) {
    const v = 110 + Math.random() * 60 | 0
    g.fillStyle = `rgba(${v},${v},${v},.35)`; g.fillRect(0, Math.random() * 64, 512, Math.random() * 1.2)
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 6)
  return t
}

export function createPotScene(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 0.95
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap

  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environmentIntensity = 0.55

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100)
  const key = new THREE.DirectionalLight('#FFF3E0', 2.2)
  key.position.set(-4, 8, 5); key.castShadow = true
  key.shadow.mapSize.set(1024, 1024); key.shadow.camera.left = key.shadow.camera.bottom = -4; key.shadow.camera.right = key.shadow.camera.top = 4
  key.shadow.radius = 6; key.shadow.bias = -0.0005
  scene.add(key)
  const rim = new THREE.DirectionalLight('#BFD8FF', 1.2); rim.position.set(5, 4, -6); scene.add(rim)
  scene.add(new THREE.HemisphereLight('#FFF6E8', '#B9A58C', 0.5))
  const fireLight = new THREE.PointLight('#FF7A1A', 0, 6, 1.5); fireLight.position.set(0, -0.15, 0); scene.add(fireLight)

  const brushed = brushedTexture()
  const alu = new THREE.MeshPhysicalMaterial({ color: '#C8C2B8', metalness: 1, roughness: 0.3, roughnessMap: brushed, clearcoat: 0.4, clearcoatRoughness: 0.2, side: THREE.DoubleSide })
  const aluDark = new THREE.MeshPhysicalMaterial({ color: '#8E877E', metalness: 1, roughness: 0.45, side: THREE.DoubleSide })
  const iron = new THREE.MeshStandardMaterial({ color: '#2A2522', metalness: 0.6, roughness: 0.6 })

  const pot = new THREE.Group(); scene.add(pot)

  // الجسم: بروفايل بيلف حوالين نفسه (عريض تحت، ضيق عند الرقبة، وحزامين بارزين)
  const outer = [V(0, 0), V(0.95, 0), V(1.08, 0.05), V(1.16, 0.25), V(1.15, 0.6), V(1.1, 1.0), V(1.02, 1.35),
    V(1.04, 1.38), V(1.04, 1.44), V(1.0, 1.47), V(0.94, 1.75), V(0.96, 1.78), V(0.96, 1.84), V(0.92, 1.87), V(0.9, 2.1),
    V(0.97, 2.14), V(0.99, 2.2), V(0.96, 2.25), V(0.86, 2.25), V(0.86, 0.22), V(0.001, 0.22)]
  const body = new THREE.Mesh(new THREE.LatheGeometry(outer, 96), alu)
  body.castShadow = true; body.receiveShadow = true
  pot.add(body)

  // الودان والمسامير
  for (const s of [-1, 1]) {
    const h = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.055, 16, 40, Math.PI * 1.1), alu)
    h.position.set(s * 1.0, 1.78, 0); h.rotation.set(0, s > 0 ? 0 : Math.PI, -Math.PI / 2 - 0.15); h.castShadow = true
    pot.add(h)
    for (const z of [-0.05, 0.05]) {
      const r = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 8), alu)
      r.position.set(s * 0.97, 1.62 + z * 0, z * 4); pot.add(r)
    }
  }

  // الفول جوه: صوص بني ولمعة زيت، وفوقه حبات فول
  const sauce = new THREE.Mesh(new THREE.CircleGeometry(0.86, 64),
    new THREE.MeshPhysicalMaterial({ color: '#5A3416', roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.15 }))
  sauce.rotation.x = -Math.PI / 2; sauce.position.y = 1.9; pot.add(sauce)
  const beanGeo = new THREE.SphereGeometry(1, 12, 8)
  const beanMat = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.4, clearcoat: 0.8, clearcoatRoughness: 0.2 })
  const beanColors = ['#7A4A22', '#6B3D1B', '#8C5A2B', '#5E3517', '#9A6634'].map((c) => new THREE.Color(c))
  const BEANS = 260
  const beans = new THREE.InstancedMesh(beanGeo, beanMat, BEANS)
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), p3 = new THREE.Vector3()
  for (let i = 0; i < BEANS; i++) {
    const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 0.8
    p3.set(Math.cos(a) * r, 1.91 + Math.random() * 0.04, Math.sin(a) * r)
    e.set((Math.random() - 0.5) * 0.6, Math.random() * Math.PI, (Math.random() - 0.5) * 0.6); q.setFromEuler(e)
    const k = 0.85 + Math.random() * 0.3; sc.set(0.075 * k, 0.045 * k, 0.055 * k)
    beans.setMatrixAt(i, m4.compose(p3, q, sc)); beans.setColorAt(i, beanColors[i % beanColors.length])
  }
  pot.add(beans)

  // الغطا: قبة وحرف وزرار
  const lid = new THREE.Group(); pot.add(lid)
  const lidProfile = [V(0.001, 0.5), V(0.25, 0.48), V(0.55, 0.38), V(0.8, 0.2), V(0.94, 0.07), V(1.0, 0.03), V(1.0, -0.02), V(0.9, -0.02), V(0.9, -0.08), V(0.86, -0.08)]
  const lidMesh = new THREE.Mesh(new THREE.LatheGeometry(lidProfile, 96), alu); lidMesh.castShadow = true; lid.add(lidMesh)
  const knob = new THREE.Mesh(new THREE.LatheGeometry([V(0.001, 0.72), V(0.14, 0.7), V(0.2, 0.64), V(0.19, 0.58), V(0.09, 0.55), V(0.07, 0.49)], 48), alu)
  knob.castShadow = true; lid.add(knob)
  const lidRest = new THREE.Vector3(0, 2.27, 0)

  // المغرفة: كورة نصها مفتوح، وإيد طويلة آخرها معقوف
  const ladle = new THREE.Group(); scene.add(ladle)
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.24, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), alu); bowl.castShadow = true
  ladle.add(bowl)
  const curve = new THREE.CatmullRomCurve3([[0.24, 0, 0], [0.3, 0.2, 0], [0.27, 0.8, 0], [0.22, 1.35, 0], [0.12, 1.56, 0], [-0.03, 1.55, 0], [-0.07, 1.44, 0]].map((a) => new THREE.Vector3(...a)))
  const handle = new THREE.Mesh(new THREE.TubeGeometry(curve, 64, 0.03, 10), alu); handle.castShadow = true; ladle.add(handle)
  const scoop = new THREE.InstancedMesh(beanGeo, beanMat, 16)
  for (let i = 0; i < 16; i++) {
    const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 0.17
    e.set(Math.random(), Math.random() * 3, Math.random()); q.setFromEuler(e)
    scoop.setMatrixAt(i, m4.compose(p3.set(Math.cos(a) * r, -0.02 + Math.random() * 0.04, Math.sin(a) * r), q, sc.set(0.07, 0.045, 0.05)))
    scoop.setColorAt(i, beanColors[i % beanColors.length])
  }
  const scoopSauce = new THREE.Mesh(new THREE.CircleGeometry(0.2, 32), sauce.material); scoopSauce.rotation.x = -Math.PI / 2; scoopSauce.position.y = -0.04
  const scoopGroup = new THREE.Group(); scoopGroup.add(scoop, scoopSauce); ladle.add(scoopGroup)
  // وضعين للمغرفة: متعلقة على الودن، وجوه القدرة بتغرف، وطالعة مليانة
  const L = {
    hang: { p: new THREE.Vector3(1.32, 0.33, 0.18), r: new THREE.Euler(0, 0, -0.08) },
    dip: { p: new THREE.Vector3(0.12, 1.88, 0.05), r: new THREE.Euler(0, 0.2, 0.55) },
    up: { p: new THREE.Vector3(0.45, 2.7, 0.9), r: new THREE.Euler(-0.45, 0.4, 0.4) },
  }

  // البوتاجاز: حلقة حديد ورجلين، ولهب
  const stand = new THREE.Group(); scene.add(stand)
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.05, 12, 64), iron); ring.rotation.x = Math.PI / 2; ring.position.y = -0.02; stand.add(ring)
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2, leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.4, 8), iron)
    leg.position.set(Math.cos(a) * 0.75, -0.22, Math.sin(a) * 0.75); stand.add(leg)
  }
  const flames = []
  const flameGeo = new THREE.ConeGeometry(0.085, 0.42, 12, 1, true); flameGeo.translate(0, 0.21, 0)
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2
    for (const [col, s] of [['#FF5A0A', 1], ['#FFB020', 0.7], ['#3D8BFF', 0.4]]) {
      const f = new THREE.Mesh(flameGeo, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }))
      f.position.set(Math.cos(a) * (0.42 + s * 0.06), -0.4, Math.sin(a) * (0.42 + s * 0.06)); f.userData = { s, ph: Math.random() * 10 }
      stand.add(f); flames.push(f)
    }
  }

  const fireGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTexture(), color: '#FF7A1A', transparent: true, depthWrite: false, toneMapped: false }))
  fireGlow.position.set(0, -0.2, 0); fireGlow.scale.set(2.6, 1.1, 1); scene.add(fireGlow)
  // ضل على الأرض
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShadowMaterial({ opacity: 0.12 }))
  floor.rotation.x = -Math.PI / 2; floor.position.y = -0.42; floor.receiveShadow = true; scene.add(floor)
  pot.position.y = 0.02

  // البخار
  const puff = puffTexture()
  const steam = Array.from({ length: 60 }, () => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, color: '#ffffff', transparent: true, opacity: 0, depthWrite: false }))
    s.visible = false; scene.add(s); return { s, life: 0, max: 1, v: new THREE.Vector3() }
  })
  let steamI = 0, steamAcc = 0

  // الحالة اللي السكشن بيحرّكها
  const params = { az: 0, el: 10, dist: 9.5, ty: 1.15, lid: 0, ladle: 0, fire: 1, steam: 0.3, spin: 0 }
  let mx = 0, my = 0, tmx = 0, tmy = 0
  const target = new THREE.Vector3()

  // التأطير: القدرة لازم تدخل في المساحة اللي فاضية من الكلام، أيًا كان حجم الشاشة
  let fitDist = 10.5
  function resize(w, h) {
    renderer.setSize(w, h, false); camera.aspect = w / h
    const narrow = camera.aspect < 0.9
    const tanH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
    const fracW = narrow ? 0.86 : 0.38, fracH = narrow ? 0.38 : 0.5
    fitDist = Math.max(3.4 / (2 * tanH * fracH), 3.6 / (2 * tanH * camera.aspect * fracW))
    // على الموبايل القدرة تطلع لفوق شوية عشان الكلام تحت، وعلى الديسكتوب تنزل شوية عشان العنوان فوق
    camera.setViewOffset(w, h, 0, h * (narrow ? 0.04 : -0.12), w, h)
    camera.updateProjectionMatrix()
  }
  function pointer(nx, ny) { tmx = nx; tmy = ny }

  const lerpV = (a, b, t) => a.clone().lerp(b, t)
  const lerpE = (a, b, t) => new THREE.Euler(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, a.z + (b.z - a.z) * t)
  const smooth = (t) => t * t * (3 - 2 * t)

  let raf = 0, last = performance.now(), running = false
  function frame(now) {
    raf = requestAnimationFrame(frame)
    const dt = Math.min((now - last) / 1000, 0.05); last = now
    const t = now / 1000
    mx += (tmx - mx) * 0.06; my += (tmy - my) * 0.06

    // الكاميرا بتلف حوالين القدرة
    const az = THREE.MathUtils.degToRad(params.az + mx * 10), el = THREE.MathUtils.degToRad(Math.min(params.el - my * 6, 88))
    const dist = fitDist * (params.dist / 10.5)
    target.set(0, params.ty, 0)
    camera.position.set(Math.sin(az) * Math.cos(el) * dist, params.ty + Math.sin(el) * dist, Math.cos(az) * Math.cos(el) * dist)
    camera.lookAt(target)
    pot.rotation.y = params.spin

    // الغطا: بيترفع ويميل ناحيتك
    const L1 = smooth(Math.min(params.lid, 1))
    lid.position.set(lidRest.x - L1 * 0.35 - smooth(Math.min(params.ladle, 1)) * 1.1, lidRest.y + L1 * 1.25 + Math.sin(t * 2) * 0.02 * L1, lidRest.z - L1 * 0.15)
    lid.rotation.set(L1 * 0.35, 0, L1 * 0.45)
    // رعشة خفيفة للغطا والقدرة بتغلي
    if (L1 < 0.05) lid.position.y += Math.max(0, Math.sin(t * 9)) * 0.008 * params.fire

    // المغرفة: من الودن ← تغطس في الفول ← تطلع مليانة
    const k = params.ladle
    let lp, lr
    if (k < 0.5) { const s = smooth(k / 0.5); lp = lerpV(L.hang.p, L.dip.p, s); lr = lerpE(L.hang.r, L.dip.r, s); lp.y += Math.sin(s * Math.PI) * 1.4 }
    else { const s = smooth((k - 0.5) / 0.5); lp = lerpV(L.dip.p, L.up.p, s); lr = lerpE(L.dip.r, L.up.r, s) }
    ladle.position.copy(lp).applyAxisAngle(new THREE.Vector3(0, 1, 0), params.spin); ladle.rotation.copy(lr); ladle.rotation.y += params.spin
    scoopGroup.visible = k > 0.48
    scoopGroup.scale.setScalar(THREE.MathUtils.clamp((k - 0.48) * 8, 0.001, 1))

    // النار بترقص
    for (const f of flames) {
      const n = 0.75 + Math.sin(t * 13 + f.userData.ph) * 0.18 + Math.sin(t * 29 + f.userData.ph * 2) * 0.1
      f.scale.set(1, Math.max(0.001, n * f.userData.s * params.fire * 1.6), 1)
      f.material.opacity = 0.85 * Math.min(1, params.fire * 1.5)
    }
    fireLight.intensity = params.fire * (9 + Math.sin(t * 17) * 2 + Math.sin(t * 7) * 1.2)
    fireGlow.material.opacity = params.fire * (0.55 + Math.sin(t * 11) * 0.08)

    // البخار: بيطلع من تحت الغطا، وكتير لما الغطا يتفتح
    steamAcc += dt * (4 + params.steam * 26)
    while (steamAcc > 1) {
      steamAcc--
      const p = steam[steamI++ % steam.length]
      const open = L1 > 0.3, a = Math.random() * Math.PI * 2, r = open ? Math.random() * 0.6 : 0.95
      p.s.visible = true; p.life = 0; p.max = 2 + Math.random() * 1.5
      p.s.position.set(Math.cos(a) * r, open ? 2.0 : 2.3, Math.sin(a) * r)
      p.v.set((Math.random() - 0.5) * 0.25, 0.7 + Math.random() * 0.5, (Math.random() - 0.5) * 0.25)
    }
    for (const p of steam) {
      if (!p.s.visible) continue
      p.life += dt; const kk = p.life / p.max
      if (kk >= 1) { p.s.visible = false; continue }
      p.s.position.addScaledVector(p.v, dt); p.s.position.x += Math.sin(t * 1.5 + p.max * 3) * dt * 0.15
      p.s.scale.setScalar(0.4 + kk * 1.6)
      p.s.material.opacity = Math.sin(kk * Math.PI) * (0.1 + params.steam * 0.22)
    }

    renderer.render(scene, camera)
  }


  return {
    params, resize, pointer,
    start() { if (!running) { running = true; last = performance.now(); raf = requestAnimationFrame(frame) } },
    stop() { running = false; cancelAnimationFrame(raf) },
    dispose() { cancelAnimationFrame(raf); renderer.dispose(); pmrem.dispose(); brushed.dispose(); puff.dispose() },
  }
}
