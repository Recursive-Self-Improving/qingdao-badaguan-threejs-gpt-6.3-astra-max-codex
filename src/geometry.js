import * as THREE from 'three'

export const TAU = Math.PI * 2
export const { sin, cos, abs, sqrt, PI, hypot } = Math
export const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v))
let seed = 17032
export function random(a = 0, b = 1) {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return a + (b - a) * (seed / 4294967296)
}
export const pick = (arr) => arr[Math.floor(random(0, arr.length))]
export const rgb = (color) =>
  typeof color === 'number' ? [(color >> 16) / 255, ((color >> 8) & 255) / 255, (color & 255) / 255] : color
export const tint = (color, f) => rgb(color).map((x) => x * f)
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
export const mul = (a, f) => [a[0] * f, a[1] * f, a[2] * f]
export const norm = (a) => mul(a, 1 / (hypot(...a) || 1))
export const cross = ([x, y, z], [u, v, w]) => [y * w - z * v, z * u - x * w, x * v - y * u]
export const up = [0, 1, 0]

// All buildings, street furniture and trees are built in local frames, then
// batched by texture and neighbourhood. No scene graph node per leaf or brick.
class Batch {
  pos = []
  uv = []
  normal = []
  color = []
  idx = []
  toGeometry() {
    const geo = new THREE.BufferGeometry()
    for (const [name, data, size] of [
      ['position', this.pos, 3],
      ['uv', this.uv, 2],
      ['normal', this.normal, 3],
      ['color', this.color, 3],
    ])
      geo.setAttribute(name, new THREE.Float32BufferAttribute(data, size))
    geo.setIndex(this.idx)
    geo.computeBoundingSphere()
    return geo
  }
}

export class Survey {
  batches = new Map()
  obstacles = []
  lamps = []
  constructor() {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 1536
    this.ground = canvas.getContext('2d')
    this.ground.fillStyle = '#fff'
    this.ground.fillRect(0, 0, canvas.width, canvas.height)
    // 192 m square, 8 px/m. Centre on the part accessible on foot.
    this.ground.setTransform(8, 0, 0, 8, 8 * 124, 8 * 96)
    this.world = new Frame(this, [0, 0, 0], 0)
  }
  batch(name, cell) {
    const key = name + ':' + cell
    let out = this.batches.get(key)
    if (!out) {
      out = new Batch()
      this.batches.set(key, out)
    }
    return out
  }
  build(scene, materials) {
    for (const [key, data] of this.batches) {
      const material = materials[key.split(':')[0]]
      const mesh = new THREE.Mesh(data.toGeometry(), material)
      mesh.name = key
      mesh.renderOrder = material.userData.order || 0
      scene.add(mesh)
      this.batches.delete(key)
    }
  }
}

export class Frame {
  constructor(survey, origin, angle) {
    this.survey = survey
    this.origin = origin
    this.angle = angle
    this.s = sin(angle)
    this.c = cos(angle)
    this.cell = Math.floor(origin[0] / 36) + ',' + Math.floor(origin[2] / 36)
  }
  at(x, y, z, angle = 0) {
    return new Frame(this.survey, this.point([x, y, z]), this.angle + angle)
  }
  vector([x, y, z]) {
    return [this.c * x + this.s * z, y, this.c * z - this.s * x]
  }
  point(p) {
    return add(this.origin, this.vector(p))
  }
  block(x, z, w, d) {
    const [cx, , cz] = this.point([x, 0, z])
    this.survey.obstacles.push({ x: cx, z: cz, w: w / 2, d: d / 2, c: this.c, s: this.s })
  }
  shade(x, z, rx, rz, strength = 0.55) {
    const [cx, , cz] = this.point([x, 0, z])
    const ctx = this.survey.ground
    ctx.save()
    ctx.translate(cx, cz)
    ctx.rotate(-this.angle)
    ctx.scale(rx, rz)
    const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
    gradient.addColorStop(0, 'rgba(0,0,0,' + strength + ')')
    gradient.addColorStop(0.4, 'rgba(0,0,0,' + strength * 0.51 + ')')
    gradient.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = gradient
    ctx.fillRect(-1, -1, 2, 2)
    ctx.restore()
  }
  // Coordinates proceed counterclockwise, starting in the lower left.
  face(tex, color, pts, u = 1, v = 1, normal, customUV) {
    const batch = this.survey.batch(tex, this.cell)
    const i = batch.pos.length / 3
    const n = this.vector(normal || norm(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0]))))
    const col = rgb(color)
    for (const p of pts) {
      batch.pos.push(...this.point(p))
      batch.normal.push(...n)
      batch.color.push(...col)
    }
    if (customUV) batch.uv.push(...customUV)
    else if (pts.length === 4) batch.uv.push(0, 0, u, 0, u, v, 0, v)
    else batch.uv.push(0, 0, u, 0, u / 2, v)
    batch.idx.push(i, i + 1, i + 2)
    if (pts.length === 4) batch.idx.push(i, i + 2, i + 3)
  }
  box(x, y, z, w, h, d, color, tex = 'plain', size = 3, bottom = true) {
    const l = x - w / 2,
      r = x + w / 2,
      b = y - h / 2,
      t = y + h / 2,
      f = z + d / 2,
      a = z - d / 2
    const u = w / size,
      v = h / size,
      k = d / size
    this.face(
      tex,
      color,
      [
        [l, b, f],
        [r, b, f],
        [r, t, f],
        [l, t, f],
      ],
      u,
      v,
      [0, 0, 1],
    )
    this.face(
      tex,
      color,
      [
        [r, b, a],
        [l, b, a],
        [l, t, a],
        [r, t, a],
      ],
      u,
      v,
      [0, 0, -1],
    )
    this.face(
      tex,
      color,
      [
        [r, b, f],
        [r, b, a],
        [r, t, a],
        [r, t, f],
      ],
      k,
      v,
      [1, 0, 0],
    )
    this.face(
      tex,
      color,
      [
        [l, b, a],
        [l, b, f],
        [l, t, f],
        [l, t, a],
      ],
      k,
      v,
      [-1, 0, 0],
    )
    this.face(
      tex,
      color,
      [
        [l, t, f],
        [r, t, f],
        [r, t, a],
        [l, t, a],
      ],
      u,
      k,
      up,
    )
    if (bottom)
      this.face(
        tex,
        color,
        [
          [l, b, a],
          [r, b, a],
          [r, b, f],
          [l, b, f],
        ],
        u,
        k,
        [0, -1, 0],
      )
  }
  floor(x, z, w, d, y, color, tex, size = 3) {
    const l = x - w / 2,
      r = x + w / 2,
      f = z + d / 2,
      a = z - d / 2
    this.face(
      tex,
      color,
      [
        [l, y, f],
        [r, y, f],
        [r, y, a],
        [l, y, a],
      ],
      w / size,
      d / size,
      up,
    )
  }
  pole(x, y, z, rb, rt, h, col, n = 10, tex = 'plain', size = 3, cap = true) {
    this.link([x, y, z], [x, y + h, z], rb, rt, col, n, tex, size, cap)
  }
  link(a, b, rb, rt, color, n = 6, tex = 'plain', size = 3, cap = false) {
    const batch = this.survey.batch(tex, this.cell)
    const axis = norm(sub(b, a))
    const t = norm(cross(axis, abs(axis[2]) < 0.9 ? [0, 0, 1] : up))
    const k = cross(axis, t)
    const length = hypot(...sub(a, b))
    const col = rgb(color)
    const i = batch.pos.length / 3
    const repeat = Math.max(1, Math.round((TAU * rb) / size))
    for (let j = 0; j <= n; j++) {
      const angle = (j / n) * TAU
      const dir = add(mul(t, cos(angle)), mul(k, sin(angle)))
      const normal = this.vector(norm(add(dir, mul(axis, (rb - rt) / length))))
      batch.normal.push(...normal, ...normal)
      batch.pos.push(...this.point(add(a, mul(dir, rb))), ...this.point(add(b, mul(dir, rt))))
      batch.uv.push((j / n) * repeat, 0, (j / n) * repeat, length / size)
      batch.color.push(...col, ...col)
      const m = i + j * 2
      if (j > 0) batch.idx.push(m - 2, m, m + 1, m - 2, m + 1, m - 1)
      if (cap && j > 1) batch.idx.push(i + 1, m - 1, m + 1)
    }
  }
}
