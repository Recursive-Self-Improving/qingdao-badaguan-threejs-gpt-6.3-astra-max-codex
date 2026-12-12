import * as THREE from 'three'
import { TAU, random, sin, cos } from './geometry.js'

function paint(w, h, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d'), w, h)
  const texture = new THREE.CanvasTexture(canvas)
  texture.anisotropy = 4
  return texture
}

function maple(ctx, x, y, r, angle, light) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)
  ctx.scale(r, r * random(0.65, 1.22))
  ctx.fillStyle = 'rgb(' + light + ' ' + light + ' ' + light + ')'
  ctx.beginPath()
  ctx.moveTo(-0.06, 0.87)
  for (const [a, b] of [
    [-0.83, 0.39],
    [-0.47, 0.19],
    [-1, -0.38],
    [-0.34, -0.24],
    [-0.32, -0.57],
    [-0.15, -0.49],
    [0.01, -1.23],
    [0.25, -0.53],
    [0.34, -0.64],
    [0.32, -0.23],
    [1, -0.55],
    [0.75, -0.16],
    [0.58, 0.14],
    [0.94, 0.37],
    [0.12, 0.78],
    [0.03, 1.21],
  ])
    ctx.lineTo(a, b)
  ctx.closePath()
  ctx.fill()
  ctx.clip()
  ctx.fillStyle = '#53230b31'
  ctx.fillRect(0.04, -1.2, 1.1, 2.4)
  ctx.lineWidth = 0.035
  ctx.strokeStyle = '#fff9b047'
  ctx.beginPath()
  ctx.moveTo(0, 1.16)
  ctx.lineTo(0, -1.1)
  ctx.moveTo(-0.86, -0.35)
  ctx.lineTo(0.02, 0.53)
  ctx.lineTo(0.92, -0.45)
  ctx.stroke()
  ctx.restore()
}

// Textured sprays give the large crowns a fine, broken silhouette at a
// fraction of the cost of using a mesh for each individual leaf.
function foliage(ctx, w, h) {
  for (let i = 0; i < 17; i++) {
    const a = (TAU * i) / 17 + random(-0.3, 0.3),
      r = random(38, 181)
    const x = w / 2 + sin(a) * r,
      y = h / 2 + cos(a) * r
    ctx.strokeStyle = '#6b4c29'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(w / 2, h / 2)
    ctx.quadraticCurveTo(w / 2 + sin(a + 0.19) * r * 0.6, h / 2 + cos(a + 0.19) * r * 0.6, x, y)
    ctx.stroke()
    for (let j = 0; j < 14; j++) {
      const q = random(0, TAU)
      const l = random(1, 63)
      maple(
        ctx,
        x + cos(q) * l,
        y + sin(q) * l,
        random(11, 26),
        q + random(-0.5, 0.5),
        random(145, 246) + r * 0.14,
      )
    }
  }
}

function needles(ctx) {
  for (let i = 0; i < 85; i++) {
    const x = random(-211, 211),
      y = random(48, 274) + 48 * (Math.abs(x) / 211)
    ctx.strokeStyle = '#544d41'
    ctx.lineWidth = 1.6
    ctx.beginPath()
    ctx.moveTo(256, 416)
    ctx.quadraticCurveTo(256 + x * 0.67, 330, 256 + x, y + 52)
    ctx.stroke()
    for (let j = 0; j < 80; j++) {
      const light = Math.floor(random(101, 255))
      ctx.strokeStyle = 'rgb(' + light + ' ' + light + ' ' + light + ')'
      ctx.lineWidth = random(0.85, 2.31)
      ctx.beginPath()
      ctx.moveTo(256 + x, y + 54)
      ctx.lineTo(256 + x + random(-30, 30) + x * 0.065, y + random(-19, 69))
      ctx.stroke()
    }
  }
}

function tuft(ctx) {
  for (let i = 0; i < 66; i++) {
    const x = random(48, 208),
      a = random(-55, 55),
      y = random(12, 191)
    const c = random(125, 245)
    ctx.fillStyle = 'rgb(' + c + ' ' + c + ' ' + c + ')'
    ctx.beginPath()
    ctx.moveTo(x, 256)
    ctx.quadraticCurveTo(x + a * 0.1, y + 24, x + a, y)
    ctx.quadraticCurveTo(x + a * 0.19, y + 54, x + random(2, 7), 256)
    ctx.fill()
  }
}

function roadSign(chinese, english, compass) {
  return paint(768, 220, (ctx, w, h) => {
    ctx.fillStyle = '#1365a4'
    ctx.fillRect(0, 0, w, h)
    ctx.lineWidth = 5
    ctx.strokeStyle = ctx.fillStyle = '#fffce7'
    ctx.beginPath()
    ctx.roundRect(6, 6, w - 12, h - 12, 9)
    ctx.stroke()
    ctx.textAlign = 'center'
    ctx.font = 'bold 92px sans-serif'
    ctx.fillText(chinese, 384, 111)
    ctx.font = 'bold 49px sans-serif'
    ctx.fillText(english, 384, 183)
    ctx.font = 'bold 34px sans-serif'
    ctx.fillText(compass[0], 57, 89)
    ctx.fillText(compass[1], 711, 89)
    ctx.lineWidth = 8
    for (const x of [51, 717]) {
      const d = x === 51 ? -1 : 1
      ctx.beginPath()
      ctx.moveTo(x - 25 * d, 143)
      ctx.lineTo(x + 20 * d, 143)
      ctx.moveTo(x, 126)
      ctx.lineTo(x + 20 * d, 143)
      ctx.lineTo(x, 160)
      ctx.stroke()
    }
  })
}

export async function makeTextures() {
  const loader = new THREE.TextureLoader()
  const photos = {
    stone: 'rustic_stone_wall',
    blocks: 'stone_wall_05',
    bark: 'bark_brown_02',
    roof: 'clay_roof_tiles_02',
    rock: 'seaside_rock',
    lawn: 'grass_ground',
    walk: 'large_floor_tiles_02',
    road: 'stone_floor',
  }
  const result = {}
  await Promise.all(
    Object.entries(photos).map(async ([name, file]) => {
      const t = await loader.loadAsync(new URL(`./assets/textures/${file}.webp`, import.meta.url).href)
      t.wrapS = t.wrapT = THREE.RepeatWrapping
      t.anisotropy = 4
      result[name] = t
    }),
  )
  return Object.assign(result, {
    canopy: paint(512, 512, foliage),
    pine: paint(512, 512, needles),
    tufts: paint(256, 256, tuft),
    fallen: paint(128, 128, (c) => maple(c, 64, 64, 51, 0.1, 255)),
    sign1: roadSign('黄 海 路', 'HUANGHAI LU', '东西'),
    sign2: roadSign('居 庸 关 路', 'JUYONGGUAN LU', '南北'),
    number: paint(256, 176, (ctx, w, h) => {
      ctx.fillStyle = '#155c90'
      ctx.fillRect(0, 0, w, h)
      ctx.lineWidth = 5
      ctx.strokeStyle = ctx.fillStyle = '#ffffff'
      ctx.strokeRect(4, 4, w - 8, h - 8)
      ctx.textAlign = 'center'
      ctx.font = 'bold 36px sans-serif'
      ctx.fillText('黄 海 路', 128, 46)
      ctx.font = 'bold 107px sans-serif'
      ctx.fillText('18', 128, 146)
    }),
    name: paint(192, 540, (ctx, w, h) => {
      ctx.fillStyle = '#30251f'
      ctx.fillRect(0, 0, w, h)
      ctx.lineWidth = 6
      ctx.strokeStyle = ctx.fillStyle = '#edd49a'
      ctx.strokeRect(9, 9, w - 18, h - 18)
      ctx.font = 'bold 118px serif'
      ctx.textAlign = 'center'
      ;[...'花石楼'].forEach((text, i) => ctx.fillText(text, 96, 156 + i * 152))
    }),
  })
}
