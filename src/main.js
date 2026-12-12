import * as THREE from 'three'
import { makeRenderer } from './render.js'
import { Survey } from './geometry.js'
import { lighting } from './light.js'
import { makeTextures } from './textures.js'
import { streets } from './street.js'
import { coastline } from './coast.js'
import { walk } from './walk.js'
import { interfaceLayer } from './ui.js'
import { ambience } from './audio.js'
import { animateLandscape } from './motion.js'

async function start() {
  const canvas = document.getElementById('view')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const handheld = matchMedia('(pointer:coarse)').matches
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  const gl = renderer.getContext()
  const info = gl.getExtension('WEBGL_debug_renderer_info')
  const software =
    info && /swiftshader|llvmpipe|software/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.051, 460)
  const survey = new Survey()
  const textures = await makeTextures()
  streets(survey.world)
  coastline(survey.world)
  const { env, setTime, sky } = lighting(renderer, scene, survey, textures, handheld)
  const effects = software ? new THREE.Scene() : scene
  animateLandscape(effects, env, textures, survey.lamps)
  const render = makeRenderer(renderer, scene, camera, effects, sky)
  const audio = ambience()
  const ui = interfaceLayer(audio, reduced)
  const player = walk(canvas, camera, survey.obstacles, ui, reduced)
  let dirty = true,
    lastFrame = -100,
    lastUpdate = performance.now(),
    elapsed = 0,
    sync
  let movingSince = -1000,
    frameMs = 16,
    coarse = false,
    wasInMotion = false
  function resize() {
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
    player.resized()
    dirty = true
  }
  window.addEventListener('resize', resize)
  ui.onSelect = (i) => {
    player.moveTo(i)
    dirty = true
  }
  ui.onTime = (i) => {
    setTime(i)
    dirty = true
  }
  ui.onNorth = player.north
  canvas.addEventListener('webglcontextrestored', () => location.reload())

  // Keep the display sharp at rest. On slower GPUs lower just the interactive
  // resolution, and never queue a second frame while the GPU is busy.
  function frame(now) {
    requestAnimationFrame(frame)
    const dt = Math.max(0, Math.min(0.24, (now - lastUpdate) / 1000))
    lastUpdate = now
    const moving = player.update(dt)
    audio.update(camera.position.x)
    if (moving) {
      movingSince = now
      dirty = true
    }
    if (sync) {
      const state = gl.clientWaitSync(sync, 0, 0)
      if (state === gl.TIMEOUT_EXPIRED) return
      gl.deleteSync(sync)
      sync = null
      frameMs = frameMs * 0.86 + Math.min(160, now - lastFrame) * 0.14
    }
    const inMotion = now - movingSince < 210
    if (inMotion !== wasInMotion) dirty = true
    wasInMotion = inMotion
    const budget = handheld ? 1350000 : 2500000
    if (frameMs > 39) coarse = true
    if (frameMs < 27) coarse = false
    const interactive = software ? 278000 : coarse ? budget * 0.54 : budget
    const ratio = Math.min(
      devicePixelRatio,
      1.8,
      Math.sqrt((inMotion ? interactive : budget) / (innerWidth * innerHeight)),
    )
    const width = Math.round(innerWidth * ratio),
      height = Math.round(innerHeight * ratio)
    const resized = canvas.width !== width || canvas.height !== height
    if (!dirty && !resized && (reduced || ui.guiding() || now - lastFrame < (software ? 92 : 31))) return
    if (resized) renderer.setSize(width, height, false)
    if (!reduced) elapsed += Math.max(0, Math.min(0.165, (now - lastFrame) / 1000))
    env.seconds.value = elapsed
    render(dirty || resized, inMotion)
    sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)
    lastFrame = now
    dirty = false
  }
  frame(lastUpdate)
  document.body.classList.add('ready')
}

start().catch((error) => {
  console.error(error)
  const loading = document.querySelector('#loading')
  loading.querySelector('span').textContent = '無法載入景觀，請確認瀏覽器已啟用 WebGL 2。'
  loading.querySelector('.line').hidden = true
  const retry = document.createElement('button')
  retry.textContent = '重新載入'
  retry.style.pointerEvents = 'all'
  retry.onclick = () => location.reload()
  loading.append(retry)
})
