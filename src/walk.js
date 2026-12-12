import { clamp, PI, TAU, sin, cos, hypot } from './geometry.js'

export const stops = [
  { title: '花石樓', image: 'tower', x: 0, z: 23.95, yaw: 0.092, portrait: 0.313, pitch: 0.15 },
  { title: '居庸關路', image: 'avenue', x: -56, z: -24, yaw: -PI / 2, pitch: 0.082 },
  { title: '公主樓', image: 'villa', x: -41.8, z: -21.42, yaw: 0.045, pitch: 0.196 },
  { title: '海濱步道', image: 'bay', x: 6.42, z: 7.11, yaw: -0.986, pitch: -0.038 },
]

const walkKeys = [
  'KeyW',
  'KeyS',
  'KeyA',
  'KeyD',
  'ArrowLeft',
  'ArrowRight',
  'ArrowUp',
  'ArrowDown',
  'ShiftLeft',
  'ShiftRight',
]
const immersive = () => {
  document.body.classList.toggle('immersive')
  document.querySelector('#hud').inert = document.body.classList.contains('immersive')
}

// Resolve movement against oriented rectangles one short step at a time.
// Retaining the tangential component lets the camera slide along walls.
export function step(player, dx, dz, obstacles) {
  player.x += dx
  player.z += dz
  for (const block of obstacles) {
    const { x, z, c, s, w, d } = block
    const u = (player.x - x) * c - (player.z - z) * s
    const v = (player.x - x) * s + (player.z - z) * c
    const pu = w + 0.31 - Math.abs(u),
      pv = d + 0.31 - Math.abs(v)
    if (pu <= 0 || pv <= 0) continue
    const a = pu < pv ? (u < 0 ? -pu : pu) : 0
    const b = pu < pv ? 0 : v < 0 ? -pv : pv
    player.x += a * c + b * s
    player.z += b * c - a * s
  }
  player.x = clamp(player.x, -79.6, 7.27)
  player.z = clamp(player.z, -72, 74)
}

export function walk(canvas, camera, obstacles, ui, reducedMotion) {
  const keys = new Set()
  const taps = new Set()
  let changed = false
  const p = { x: 0, z: 0, yaw: 0, pitch: 0 }
  let current = 0,
    zoom = 0,
    travel = 0,
    heading = null,
    lastInput = 0,
    stillAtStart = true
  let joyX = 0,
    joyY = 0
  const fingers = new Map()
  const stick = document.querySelector('#joystick')
  const knob = stick.firstElementChild
  function moveTo(i) {
    const point = stops[i]
    current = i
    reset()
    p.x = point.x
    p.z = point.z
    p.yaw = camera.aspect < 0.94 ? (point.portrait ?? point.yaw) : point.yaw
    p.pitch = point.pitch
    heading = null
    zoom = 0
    travel = 0
    stillAtStart = true
    ui.activate(i)
    update(0)
  }
  function stopStick() {
    joyX = joyY = 0
    knob.style.transform = ''
  }
  function reset() {
    keys.clear()
    taps.clear()
    fingers.clear()
    stopStick()
  }
  function handleKey(e) {
    if (ui.guiding() || e.ctrlKey || e.altKey || e.metaKey) return
    if (walkKeys.includes(e.code)) {
      e.preventDefault()
      keys.add(e.code)
      if (!e.repeat) taps.add(e.code)
      heading = null
    }
    if (e.repeat) return
    if (/^Digit[1-4]$/.test(e.code)) ui.select(Number(e.code.slice(-1)) - 1)
    if (e.code === 'KeyH' || (e.code === 'Escape' && document.body.classList.contains('immersive')))
      immersive()
    if (e.code === 'KeyR' || e.code === 'Home') ui.select(current)
  }
  window.addEventListener('keydown', handleKey)
  window.addEventListener('keyup', (e) => keys.delete(e.code))
  window.addEventListener('blur', reset)

  canvas.addEventListener('dblclick', (e) => {
    if (!e.sourceCapabilities?.firesTouchEvents) immersive()
  })
  let lastTap = -Infinity
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return
    canvas.setPointerCapture(e.pointerId)
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY, distance: 0, at: performance.now() })
    heading = null
  })
  const gap = () => {
    const [a, b] = fingers.values()
    return hypot(a.x - b.x, a.y - b.y)
  }
  function adjustZoom(amount) {
    zoom = clamp(zoom + amount, -28, 15)
    changed = true
    lastInput = performance.now()
    stillAtStart = false
  }
  canvas.addEventListener('pointermove', (e) => {
    const f = fingers.get(e.pointerId)
    if (!f) return
    const dx = e.clientX - f.x,
      dy = e.clientY - f.y
    const before = fingers.size === 2 ? gap() : 0
    f.x = e.clientX
    f.y = e.clientY
    f.distance += hypot(dx, dy)
    if (fingers.size > 1) {
      adjustZoom((before - gap()) * 0.13)
      return
    }
    const factor = ((camera.fov * PI) / 180 / Math.min(canvas.clientHeight, 810)) * 1.58
    p.yaw += dx * factor
    p.pitch = clamp(p.pitch + dy * factor, -1.34, 1.34)
    changed = true
    lastInput = performance.now()
    stillAtStart = false
  })
  canvas.addEventListener('pointerup', (e) => {
    const f = fingers.get(e.pointerId)
    const now = performance.now()
    if (e.pointerType === 'touch' && f && f.distance < 6 && now - f.at < 280 && fingers.size === 1) {
      if (now - lastTap < 320) {
        e.preventDefault()
        immersive()
        lastTap = 0
      } else lastTap = now
    }
    fingers.delete(e.pointerId)
  })
  canvas.addEventListener('lostpointercapture', (e) => fingers.delete(e.pointerId))
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault()
      adjustZoom(clamp(e.deltaY * (e.deltaMode === 1 ? 1.84 : 0.037), -8, 8))
    },
    { passive: false },
  )
  function drive(e) {
    const box = stick.getBoundingClientRect()
    const dx = e.clientX - box.x - box.width / 2
    const dz = e.clientY - box.y - box.height / 2
    const limit = box.width * 0.34
    const dist = Math.max(hypot(dx, dz), limit)
    joyX = dx / dist
    joyY = dz / dist
    knob.style.transform = 'translate(' + joyX * limit + 'px,' + joyY * limit + 'px)'
  }
  stick.addEventListener('pointerdown', (e) => {
    stick.setPointerCapture(e.pointerId)
    drive(e)
  })
  stick.addEventListener('pointermove', (e) => {
    if (stick.hasPointerCapture(e.pointerId)) drive(e)
  })
  stick.addEventListener('lostpointercapture', stopStick)
  const pressed = (key) => Number(keys.has(key) || taps.has(key))
  function update(dt) {
    if (ui.guiding()) reset()
    const side = pressed('KeyD') - pressed('KeyA') + joyX
    const forward = pressed('KeyW') - pressed('KeyS') - joyY
    const pan = pressed('ArrowLeft') - pressed('ArrowRight')
    const tilt = pressed('ArrowUp') - pressed('ArrowDown')
    // A very quick key tap can begin and end between two rendered frames.
    if ([...taps].some((key) => !keys.has(key))) dt = Math.max(dt, 0.058)
    taps.clear()
    const moving = !!(side || forward || pan || tilt || heading !== null || changed)
    changed = false
    if (moving) stillAtStart = false
    p.yaw += pan * dt * 1.6
    p.pitch = clamp(p.pitch + tilt * dt * 1.11, -1.34, 1.34)
    if (heading !== null) {
      const delta = heading - p.yaw
      const f = reducedMotion ? 1 : 1 - Math.exp(-7.3 * dt)
      p.yaw += delta * f
      p.pitch *= 1 - f
      if (Math.abs(delta) + Math.abs(p.pitch) < 0.002 || f === 1) heading = null
    }
    if (side || forward) {
      const dist = (keys.has('ShiftLeft') || keys.has('ShiftRight') ? 8.2 : 3.72) * dt
      const amount = dist / Math.max(1, hypot(side, forward))
      const dx = (side * cos(p.yaw) - forward * sin(p.yaw)) * amount
      const dz = (-side * sin(p.yaw) - forward * cos(p.yaw)) * amount
      const steps = Math.max(1, Math.ceil(dist / 0.12))
      const before = { ...p }
      for (let i = 0; i < steps; i++) step(p, dx / steps, dz / steps, obstacles)
      travel += hypot(p.x - before.x, p.z - before.z)
      const nearby = stops.findIndex((s) => hypot(s.x - p.x, s.z - p.z) < 4.1)
      if (nearby >= 0 && nearby !== current) {
        current = nearby
        ui.activate(current)
      }
    }
    const fov = clamp(62 + Math.max(0, 1.26 - camera.aspect) * 22 + zoom, 34, 93)
    if (camera.fov !== fov) {
      camera.fov = fov
      camera.updateProjectionMatrix()
    }
    const raised = Math.min(Math.abs(p.x), Math.abs(p.x + 70), Math.abs(p.z + 24), Math.abs(p.z - 39))
    const y = 1.77 + clamp((raised - 3.54) * 2.5) * 0.117 + (reducedMotion ? 0 : 0.023 * sin(travel * 3.59))
    camera.position.set(p.x, y, p.z)
    camera.rotation.set(p.pitch, p.yaw, 0, 'YXZ')
    ui.orient(p.yaw - PI / 2)
    return moving || performance.now() - lastInput < 220
  }
  moveTo(0)
  return {
    moveTo,
    update,
    resized: () => {
      if (stillAtStart) moveTo(current)
    },
    north: () => {
      heading = PI / 2 + TAU * Math.round((p.yaw - PI / 2) / TAU)
    },
  }
}
