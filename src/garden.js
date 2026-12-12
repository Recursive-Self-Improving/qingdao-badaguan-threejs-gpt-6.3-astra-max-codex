import { PI, TAU, random, cos, sin, pick, add, sub, mul, norm, cross, up, tint } from './geometry.js'

export const amber = [0xffaf21, 0xffcf33, 0xff9320, 0xffd843, 0xffc42c]
export const scarlet = [0xe44216, 0xff7217, 0xff9221, 0xe85216, 0xff571c]
export const honey = [0xeab635, 0xffbd36, 0xed9518, 0xffe465, 0xffcf28]
export const green = [0x9ca32d, 0x697f32, 0xc3b934, 0x828a24, 0x52732d]
const pine = [0x588044, 0x3c693e, 0x3a6644, 0x315639]
const brown = [0xd44810, 0xf57d12, 0xffc42d, 0xfcac23, 0xfdcf36, 0xcf4921, 0xd18d35]

function spray(f, tex, center, width, height, normal, color, angle = 0, light = normal) {
  const x = norm(cross(Math.abs(normal[1]) > 0.98 ? [0, 0, 1] : up, normal))
  const y = cross(normal, x)
  const u = mul(add(mul(x, cos(angle)), mul(y, sin(angle))), width * 0.5)
  const v = mul(sub(mul(y, cos(angle)), mul(x, sin(angle))), height * 0.5)
  f.face(
    tex,
    color,
    [sub(sub(center, u), v), sub(add(center, u), v), add(add(center, u), v), add(sub(center, u), v)],
    1,
    1,
    light,
  )
}

function leafCloud(f, p, size, palette, count, brightness = 1, type = 'canopy') {
  const main = pick(palette)
  for (let i = 0; i < count; i++) {
    const a = random(0, TAU),
      y = random(-0.79, 0.96),
      t = Math.sqrt(1 - y * y)
    const n = [sin(a) * t, y, cos(a) * t]
    const q = add(p, mul([n[0], n[1] * 0.77, n[2]], size * random(0.32, 1.12)))
    const plane = norm(add(n, [random(-0.52, 0.52), random(-0.49, 0.62), random(-0.51, 0.51)]))
    const color = tint(
      random() < 0.66 ? main : pick(palette),
      brightness * random(0.84, 1.18) * (0.98 + 0.19 * y),
    )
    const w = random(1.03, 1.83) * size
    spray(f, type, q, w, w, plane, color, random(-PI, PI), n)
  }
}

const barkTint = [0.68, 0.62, 0.65]
function wood(f, a, b, r1, r2, sides = 7) {
  f.link(a, b, r1, r2, r2 > 0.044 ? barkTint : 0x50342b, sides, r2 > 0.044 ? 'bark' : 'plain', 2.45)
}

export function tree(f, scale, palette = amber, lean = 0, simple = false) {
  const radius = scale * random(0.265, 0.39)
  const twist = random(-0.54, 0.54)
  f.shade(0, 0, 2.1 * scale, 2.1 * scale, 0.85)
  f.block(0, 0, radius * 1.72, radius * 1.72)
  const bottom = [0, -0.15, 0]
  const middle = mul([lean * 0.24, 1.2, twist * 0.31], scale)
  const first = mul([lean * 0.53 + random(-0.13, 0.13), 2.86, twist * 0.55], scale)
  const fork = mul([lean, random(3.84, 4.52), twist], scale)
  wood(f, bottom, middle, radius * 1.56, radius, 10)
  wood(f, middle, first, radius * 1.06, radius * 0.92, 10)
  wood(f, first, fork, radius * 0.97, radius * 0.72, 9)
  if (!simple)
    for (let j = 0; j < 7; j++) {
      const a = j * 0.91
      wood(f, [0, 0.47, 0], [cos(a) * radius * 2, -0.08, sin(a) * radius * 2], radius * 0.63, 0.085)
    }
  const spread = random(0, TAU)
  const count = simple ? 6 : 9
  for (let j = 0; j < count; j++) {
    const h = j / count
    const a = spread + 2.39 * j + random(-0.41, 0.4)
    const l = scale * random(2.4, 4.42) * (1 - h * 0.56)
    const dy = (h * 3.94 + random(0.65, 1.83)) * scale
    const start = j === 0 ? first : fork
    const end = add(fork, [cos(a) * l, dy, sin(a) * l])
    const elbow = add(
      add(mul(start, 0.58), mul(end, 0.42)),
      mul([random(-0.33, 0.33), random(-0.18, 0.5), random(-0.33, 0.33)], scale),
    )
    const joint = mul(add(elbow, end), 0.5)
    joint[1] -= scale * random(0, 0.27)
    wood(f, start, elbow, radius * 0.61, radius * 0.4)
    wood(f, elbow, joint, radius * 0.44, radius * 0.29)
    wood(f, joint, end, radius * 0.31, radius * 0.14, 5)
    for (let k = 0; k < (simple ? 2 : 4); k++) {
      const branch = k === 0 ? elbow : k === 1 ? joint : end
      const angle = a + (k % 2 ? 1 : -1) * random(0.58, 1.74)
      const reach = random(0.87, 2.05) * scale
      const delta = [cos(angle) * reach, scale * random(0.63, 2.19), sin(angle) * reach]
      const tip = add(branch, delta)
      const bend = add(branch, mul(delta, 0.55))
      bend[1] -= 0.19 * scale
      wood(f, branch, bend, radius * 0.21, radius * 0.104, 5)
      wood(f, bend, tip, radius * 0.119, 0.009, 4)
      if (!simple) {
        const twig = add(bend, [
          cos(angle + 1.6) * scale,
          random(0.14, 1.21) * scale,
          sin(angle + 1.6) * scale,
        ])
        wood(f, bend, twig, radius * 0.095, 0.009, 4)
        if (k % 2) leafCloud(f, twig, scale * 0.86, palette, 4, 0.93)
      }
      leafCloud(
        f,
        tip,
        scale * random(1.02, 1.68) * (simple ? 1.5 : 1),
        palette,
        simple ? 6 : 11,
        0.96 + h * 0.16,
      )
    }
  }
}

export function evergreen(f, size = 1) {
  f.shade(0, 0, size * 2.7, size * 2.7, 0.76)
  f.block(0, 0, 0.49, 0.49)
  wood(f, [0, 0, 0], [0.09, size * 8, 0], 0.26 * size, 0.06)
  for (let j = 0; j < 40; j++) {
    const a = j * 2.4
    const h = j / 40
    const r = (0.75 + 1.96 * (1 - h)) * random(0.62, 1.12) * size
    const base = [0, (2.21 + h * 6.4) * size, 0]
    const tip = add(base, [sin(a) * r, -size * 0.18, cos(a) * r])
    wood(f, base, tip, 0.084 * size, 0.022, 5)
    for (let k = 0; k < 5; k++) {
      const x = add(tip, [random(-0.57, 0.57) * size, random(0, 0.83) * size, random(-0.57, 0.57) * size])
      const tw = random(0, TAU)
      const n = norm([sin(tw), random(-0.13, 0.94), cos(tw)])
      spray(f, 'pine', x, size * 2.31, size * 1.98, n, tint(pick(pine), 1.1 + h * 0.27), random(-0.55, 0.55))
    }
  }
}

export function bushes(f, x, z, len, height, width = 1.5, mixed = false) {
  for (let i = -len / 2 + 0.1; i < len / 2; i += random(0.48, 0.83) * width) {
    const h = height * random(0.8, 1.16)
    const b = f.at(x + i, 0, z + random(-0.16, 0.16) * width)
    const palette = mixed && random() < 0.39 ? pick([scarlet, green, honey]) : pine
    b.shade(0, 0, width * 1.23, width * 1.12, 0.8)
    b.pole(0, 0, 0, width * 0.56, width * 0.38, h * 0.88, tint(pick(palette), 0.52), 7)
    leafCloud(b, [0, h * 0.53, 0], width * 0.5, palette, 16, 1.19, 'hedge')
    for (let k = 0; k < 5; k++) {
      const a = random(0, TAU)
      const w = width * random(0.62, 1.04)
      spray(
        b,
        'hedge',
        [sin(a) * width * 0.36, h * 0.51, cos(a) * width * 0.36],
        w,
        h * 1.61,
        [sin(a), 0, cos(a)],
        pick(palette),
        0,
        [sin(a), 0.61, cos(a)],
      )
    }
  }
}

export function grasses(f, x, z, w, d, count) {
  for (let i = 0; i < count; i++) {
    const y = random(0.16, 0.54)
    const p = [x + random(-0.5, 0.5) * w, 0.09 + y * 0.42, z + random(-0.5, 0.5) * d]
    const a = random(0, PI)
    const col = pick([0xbb9e39, 0x5c792c, 0x829739, 0xacb14a, 0xe0b448])
    for (let j = 0; j < 2; j++) {
      const rot = a + (j * PI) / 2
      spray(f, 'tufts', p, y * 1.53, y, [sin(rot), 0, cos(rot)], col, 0, up)
    }
  }
}

export function leafLitter(f, x, z, w, d, y, count) {
  for (let i = 0; i < count; i++) {
    const px = x + random(-w / 2, w / 2),
      pz = z + random(-d / 2, d / 2)
    const size = random(0.116, 0.306)
    const n = norm([random(-0.085, 0.085), 1, random(-0.085, 0.085)])
    spray(
      f,
      'fallen',
      [px, y + random(0.009, 0.021), pz],
      size,
      size,
      n,
      tint(pick(brown), random(0.92, 1.31)),
      random(-PI, PI),
    )
  }
}

export function distantTree(f, size) {
  const palette = pick([amber, green, pine, scarlet])
  f.pole(0, 0, 0, 0.28, 0.16, 5.5 * size, 0x654431, 6)
  leafCloud(f, [0, 6.52 * size, 0], 3.7 * size, palette, 23, 1)
}
