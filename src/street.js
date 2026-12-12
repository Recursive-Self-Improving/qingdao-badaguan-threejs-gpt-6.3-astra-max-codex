import { PI, TAU, sin, cos, random, pick, tint } from './geometry.js'
import {
  amber,
  scarlet,
  honey,
  green,
  tree,
  evergreen,
  bushes,
  grasses,
  leafLitter,
  distantTree,
} from './garden.js'
import { huashi, villa } from './villas.js'

const iron = 0x1e2d2e,
  patina = 0x354647,
  bronze = 0x987344,
  cap = 0xb9a997
const masonry = [1.11, 1.14, 1.19]
const r = 3.75,
  kerb = 0.132,
  edge = 6.9

function lamp(f) {
  f.block(0, 0, 0.33, 0.33)
  f.shade(0, 0, 0.86, 0.86, 0.77)
  for (const [y, rb, rt, h, col] of [
    [0, 0.28, 0.265, 0.182, iron],
    [0.18, 0.238, 0.15, 0.25, patina],
    [0.42, 0.156, 0.125, 0.64, iron],
    [1.06, 0.169, 0.168, 0.059, bronze],
    [1.113, 0.159, 0.094, 0.146, iron],
    [1.24, 0.088, 0.059, 2.41, iron],
    [3.41, 0.109, 0.106, 0.064, bronze],
    [3.58, 0.119, 0.122, 0.11, iron],
    [3.69, 0.13, 0.256, 0.14, patina],
    [3.83, 0.273, 0.273, 0.08, iron],
    [4.57, 0.412, 0.398, 0.084, iron],
    [4.65, 0.397, 0.183, 0.21, patina],
    [4.85, 0.185, 0.092, 0.13, iron],
    [4.98, 0.088, 0.014, 0.225, bronze],
  ])
    f.pole(0, y, 0, rb, rt, h, col, 12)
  f.pole(0, 3.91, 0, 0.235, 0.338, 0.66, 0xffdfa0, 6, 'glow')
  for (let i = 0; i < 6; i++) {
    const s = sin((TAU * i) / 6),
      c = cos((TAU * i) / 6)
    f.link([s * 0.251, 3.87, c * 0.251], [s * 0.364, 4.59, c * 0.364], 0.022, 0.028, iron)
  }
  f.pole(0, 4.42, 0, 0.339, 0.342, 0.032, iron, 6)
  f.survey.lamps.push(f.point([0, 4.21, 0]))
}

function bench(f) {
  const wood = [0x9d5429, 0xac612d, 0x98502a, 0xb06534]
  f.shade(0, 0, 2.03, 0.96, 0.78)
  f.block(0, 0, 2.12, 0.68)
  for (let i = 0; i < 5; i++) {
    f.box(0, 0.485, 0.28 - i * 0.116, 2.21, 0.061, 0.099, pick(wood))
    if (i < 4) f.box(0, 0.616 + i * 0.129, -0.217 - i * 0.033, 2.21, 0.105, 0.061, pick(wood))
  }
  for (const x of [-0.88, 0.88]) {
    f.link([x, 0.07, 0.29], [x, 0.44, 0.187], 0.053, 0.06, iron)
    f.link([x, 0.06, -0.264], [x, 0.42, -0.141], 0.053, 0.06, iron)
    f.link([x, 0.41, -0.25], [x, 0.424, 0.32], 0.064, 0.06, iron)
    f.link([x, 0.31, -0.12], [x, 1.07, -0.39], 0.05, 0.035, iron)
    f.link([x, 0.74, -0.32], [x, 0.74, 0.18], 0.035, 0.035, iron)
    f.link([x, 0.74, 0.18], [x, 0.623, 0.31], 0.035, 0.035, iron)
    f.link([x, 0.623, 0.31], [x, 0.38, 0.26], 0.035, 0.035, iron)
    for (let i = 0; i < 4; i++)
      f.pole(x, 0.616 + i * 0.129, -0.179 - i * 0.033, 0.016, 0.016, 0.036, bronze, 6)
  }
}

function sign(f, tex) {
  f.block(0, 0, 0.19, 0.19)
  f.shade(0, 0, 0.49, 0.49, 0.68)
  f.pole(0, 0.13, 0, 0.092, 0.062, 3.08, 0x586165, 10)
  f.pole(0, 0.11, 0, 0.162, 0.126, 0.42, iron)
  f.box(0, 2.851, 0.117, 2.14, 0.646, 0.092, 0xdedbc8)
  for (let j = 0; j < 2; j++) {
    if (j === 1) f.box(0, 2.851, -0.117, 2.14, 0.646, 0.092, 0xdedbc8)
    const a = f.at(0, 2.85, (j ? -1 : 1) * 0.117, PI * j)
    a.face(
      tex,
      [1.34, 1.28, 1.29],
      [
        [-1.055, -0.302, 0.05],
        [1.055, -0.302, 0.05],
        [1.055, 0.302, 0.05],
        [-1.055, 0.302, 0.05],
      ],
    )
  }
}

function pier(f, h = 1.96, w = 0.59) {
  f.box(0, h / 2, 0, w, h, w, masonry, 'stone', 2.24, false)
  f.box(0, h - 0.136, 0, w + 0.089, 0.075, w + 0.089, 0x817566)
  f.box(0, h + 0.016, 0, w + 0.183, 0.185, w + 0.183, cap)
  f.box(0, h + 0.147, 0, w, 0.091, w, 0x988875)
  f.shade(0, 0, w * 1.6, w * 1.6, 0.68)
}

function fence(f, len, full = true) {
  f.block(0, 0, len, 0.49)
  const n = Math.max(1, Math.round(len / 4.2))
  const height = full ? 0.79 : 1.04
  f.box(0, height / 2, 0, len, height, 0.415, masonry, 'stone', 2.61, false)
  f.box(0, height + 0.046, 0, len, 0.14, 0.53, cap)
  for (let j = 0; j <= n; j++) {
    const x = (j / n - 0.5) * len
    pier(f.at(x, 0, 0), full ? 1.99 : 1.36)
    f.shade(x, 0, 4.7, 1.22, 0.67)
  }
  if (full) {
    for (const y of [0.99, 1.61, 1.77]) f.box(0, y, 0, len, 0.051, 0.056, iron)
    const num = Math.floor(len / 0.202)
    for (let i = 1; i < num; i++) {
      if (Math.abs((i / num) * n - Math.round((i / num) * n)) < 0.055) continue
      const x = (i / num - 0.5) * len
      f.box(x, 1.39, 0, 0.031, 0.96, 0.033, iron)
      f.pole(x, 1.863, 0, 0.065, 0.005, 0.12, iron, 4)
    }
  }
}

function gardenWall(f, len, gap, entrance = false, full = true) {
  const opening = entrance ? 4.6 : 4.15
  const l = len / 2 + gap - opening / 2,
    r = len / 2 - gap - opening / 2
  for (const [x, w] of [
    [-len / 2 + l / 2, l],
    [len / 2 - r / 2, r],
  ]) {
    fence(f.at(x, 0, 0), w, full)
    f.block(x, -1.37, w, 1.21)
    bushes(f, x, -1.46, w, 1.43, 1.4, true)
    grasses(f, x, 0.358, w, 0.37, Math.ceil(w * 6))
  }
  f.floor(gap, -4.41, opening, 8.94, 0.131, [1.36, 1.26, 1.22], 'walk', 4.21)
  for (const s of [-1, 1]) {
    const p = f.at(gap + (s * opening) / 2, 0, 0)
    pier(p, 2.43, 0.816)
    p.pole(0, 2.644, 0, 0.179, 0.236, 0.34, 0xffe6af, 6, 'glow')
    p.pole(0, 2.984, 0, 0.333, 0.032, 0.24, iron, 6)
    if (entrance) {
      if (s === 1)
        p.face('name', 0xffffff, [
          [-0.209, 0.85, 0.415],
          [0.209, 0.85, 0.415],
          [0.209, 2.062, 0.415],
          [-0.209, 2.062, 0.415],
        ])
      else
        p.face('number', 0xffffff, [
          [-0.24, 1.48, 0.415],
          [0.24, 1.48, 0.415],
          [0.24, 1.808, 0.415],
          [-0.24, 1.808, 0.415],
        ])
    }
  }
}

function paving(f, len, side = 1) {
  const x = (side * (edge + r)) / 2
  f.floor(x, 0, edge - r, len, kerb, [1.15, 1.1, 1.075], 'walk', 3.08)
  const count = Math.ceil(len / 1.26)
  for (let i = 0; i < count; i++) {
    const z = ((i + 0.5) / count - 0.5) * len
    f.box(
      side * (r + 0.09),
      0.068,
      z,
      0.216,
      0.151,
      len / count - 0.012,
      tint(0xbab5a8, random(0.9, 1.08)),
      'plain',
      3,
      false,
    )
    if (i % 2 === 0) f.shade(side * r, z, 0.61, 2.11, 0.41)
  }
  leafLitter(f, side * (r - 0.249), 0, 0.46, len, 0.003, len * 8)
  leafLitter(f, x, 0, edge - r - 0.61, len, kerb, len * 4)
}

function street(f, len, segments, shore = false) {
  f.floor(0, 0, 2 * r, len, 0, [1.21, 1.3, 1.41], 'road', 7.54)
  leafLitter(f, 0, 0, 2 * r - 0.06, len, 0, len * 3)
  for (const [a, b] of segments) {
    for (const s of [-1, 1]) {
      if (shore && s > 0) continue
      paving(f.at(0, 0, (a + b) / 2), b - a, s)
    }
  }
  if (shore) {
    paving(f, len, 1)
    f.floor(7.42, 0, 1.05, len, kerb, [1.15, 1.1, 1.075], 'walk', 3.08)
  }
}

function seawall(f) {
  f.box(0, -1.37, 0, 205, 2.88, 0.49, masonry, 'stone', 3.9, false)
  f.box(0, 0.19, 0, 205, 0.27, 0.54, cap)
  for (let i = -25; i <= 25; i++) {
    const p = f.at(i * 4.02, 0, 0)
    p.box(0, 0.679, 0, 0.388, 1.03, 0.395, masonry, 'blocks', 2.02)
    p.box(0, 1.18, 0, 0.472, 0.114, 0.46, cap)
    p.box(0, 1.261, 0, 0.34, 0.058, 0.33, 0x998e7c)
    p.shade(0, 0, 1.44, 0.85, 0.8)
    if (i === 25) continue
    for (const y of [0.44, 0.953, 1.07]) p.link([0, y, 0], [4.021, y, 0], 0.035, 0.035, iron)
    for (let k = 1; k < 16; k++) {
      const x = (k * 4.02) / 16
      p.box(x, 0.704, 0, 0.035, 0.681, 0.035, iron)
      if (k % 2 === 0) {
        p.link([x - 0.25, 0.68, 0], [x, 0.948, 0], 0.021, 0.021, patina, 4)
        p.link([x, 0.948, 0], [x + 0.25, 0.68, 0], 0.021, 0.021, patina, 4)
      }
    }
  }
}

function scatter(f, scale, n = 600) {
  leafLitter(f, 0, 0, 2.37, scale, 0.004, n * 0.31)
  leafLitter(f, 0, 0, 2.37, scale * 0.34, 0.004, n * 0.28)
}

export function streets(f) {
  const sections = [
    [-101, -27.75],
    [-20.25, 35.25],
    [42.75, 101],
  ]
  street(f, 202, sections, true)
  street(f.at(-70, 0, 0), 202, sections)
  for (const z of [-24, 39]) {
    const lane = f.at(-35, 0, z, PI / 2)
    street(lane, 62.5, [[-28.1, 28.1]])
    street(lane.at(0, 0, -49.4), 21.3, [[-10.65, 7.5]])
    for (const x of [-75.325, -64.675, -5.325]) {
      for (const s of [-1, 1]) {
        f.floor(x, z + (s * (r + edge)) / 2, edge - r, edge - r, kerb, [1.15, 1.1, 1.075], 'walk', 3.08)
        f.box(x, 0.068, z + s * (r + 0.09), edge - r, 0.151, 0.208, 0xbab5a8)
      }
    }
  }
  // The axis of the promenade is east-west, with the bay to the south.
  seawall(f.at(7.79, 0, 0, PI / 2))
  huashi(f.at(-19.56, 0.16, -4.75, 0.71))
  gardenWall(f.at(-edge, 0, 7.5, PI / 2), 48.8, 1.47, true)
  gardenWall(f.at(-35, 0, -17.1, PI), 55.8, -13.6, false, false)
  gardenWall(f.at(-35, 0, 32.1), 55.8, -8.6, false, false)
  gardenWall(f.at(-63.1, 0, 7.5, -PI / 2), 48.8, -6.5)
  gardenWall(f.at(-35, 0, -30.9), 55.8, -6.1)
  gardenWall(f.at(-35, 0, 45.9, PI), 55.8, 5.1, false, false)
  for (const z of [-59, 74]) {
    gardenWall(f.at(-edge, 0, z, PI / 2), 55.6, 1.9, false, false)
    gardenWall(f.at(-63.1, 0, z, -PI / 2), 55.6, 1.9, false, false)
  }
  f.floor(-59.2, 0, 134.24, 214, -0.036, [1.03, 1.26, 0.83], 'lawn', 6.3)
  f.floor(-35, 7.5, 56.15, 49.2, 0.097, [1.03, 1.26, 0.83], 'lawn', 6.3)
  villa(f.at(-43.8, 0.14, -43, 0.193), true)
  villa(f.at(-19, 0.15, -46, -0.32))
  villa(f.at(-23, 0.14, 21, 1.05))
  villa(f.at(-47, 0.14, 17, 2.86))
  villa(f.at(-47, 0.14, -5, 3.06))
  for (const [x, z, a] of [
    [-20, -76, 1.26],
    [-47, -73, 1.8],
    [-19, 59, 1.2],
    [-43, 61, 2.82],
    [-21, 91, 0.76],
    [-89, -13, 1.45],
    [-87, 23, 1.52],
    [-88, 63, 1.08],
    [-92, -55, 1.4],
  ]) {
    villa(f.at(x, 0.12, z, a), false, true)
  }
  // Preserve a sight line from the seafront to the round tower.
  for (const [x, z, size, palette, lean] of [
    [-5.06, 19.5, 1.2, amber, -0.33],
    [4.52, 15.36, 1.18, scarlet, -1.26],
    [-4.81, -7.2, 0.95, scarlet, -0.59],
    [-4.82, -15.86, 1.11, amber, 0.43],
    [4.91, -2, 1.01, amber, -0.53],
    [5.01, -13.04, 0.93, honey, -0.63],
    [-4.84, 27.44, 1.11, scarlet, 0.61],
    [5.1, 28.41, 0.99, honey, -0.83],
    [-4.9, 33.98, 1.17, honey, 0.69],
    [5.01, 40.46, 1.17, amber, -0.56],
  ]) {
    const spot = f.at(x, kerb, z)
    tree(spot, size, palette, lean)
    scatter(spot, 7)
  }
  for (const z of [-93, -83, -73, -63, -52, -42, -32, 47, 56, 66, 76, 86, 96]) {
    for (const s of [-1, 1]) {
      const p = f.at(4.91 * s, kerb, z + random(-0.63, 0.63))
      tree(p, random(0.91, 1.23), pick([scarlet, honey, green, amber]), -s * 0.69, true)
      scatter(p, 6, 240)
    }
  }
  for (const z of [-24, 39]) {
    for (let i = 0; i < 7; i++) {
      const x = -8.17 - i * 8.83
      for (const s of [-1, 1]) {
        if (z === -24 && (i === 3 || i === 4) && s === -1) continue
        const t = f.at(x + random(-0.56, 0.56), kerb, z + s * 4.97, PI / 2)
        tree(
          t,
          random(0.98, 1.23),
          s === -1 ? pick([scarlet, amber]) : pick([amber, scarlet, honey]),
          s * 0.77,
          z === 39,
        )
        scatter(t, 7.9, 440)
      }
    }
    for (const x of [-13, -32, -49]) {
      lamp(f.at(x, kerb, z + 4.71))
      bench(f.at(x - 2, kerb, z + 5.88, PI))
    }
  }
  for (const z of [-76, -55, -33, -12, 12.95, 33.4, 57, 79]) {
    lamp(f.at(6.91, kerb, z))
    bench(f.at(6.74, kerb, z - 3.14, -PI / 2))
  }
  for (const z of [-47, -17.49, 3.38, 23.38, 47.6, 72]) lamp(f.at(-4.81, kerb, z))
  for (const z of [-62, -35, -10.65, 11.67, 30.74, 52]) bench(f.at(-5.96, kerb, z, PI / 2))
  sign(f.at(-5.73, 0, 15.77, 0.67), 'sign1')
  sign(f.at(-7.73, 0, -28.47, 1.28), 'sign2')
  sign(f.at(-6.43, 0, 44.08, -0.24), 'sign1')
  for (const [x, z, s] of [
    [-12.72, 10.57, 0.79],
    [-9.16, -12.1, 1.1],
    [-29, 3.36, 1.44],
    [-32, -34, 1.22],
    [-55, -35, 1.2],
    [-19, -32.5, 1.51],
    [-12.68, 25.17, 1.49],
  ])
    evergreen(f.at(x, 0, z), s)
  for (const [x, z, p] of [
    [-14, 12.41, scarlet],
    [-19.22, -15, honey],
    [-30.5, -8, scarlet],
    [-33, 23, green],
    [-10.5, 30.1, amber],
    [-52, -48, amber],
    [-21, -57, scarlet],
    [-55, 22, amber],
  ]) {
    tree(f.at(x, 0, z), 1.18, p, 0.26)
  }
  for (let i = 0; i < 75; i++) {
    const x = random(-100, -8),
      z = random(-94, 94)
    if (x < -79 || Math.abs(z) > 58 || (x < -26 && x > -38 && z > -10 && z < 19))
      distantTree(f.at(x, 0, z), random(0.77, 1.62))
  }
  for (let i = -103; i < 102; i += 6.68) {
    distantTree(f.at(-106, 0, i), random(1.3, 1.91))
    if (i < -4) for (const s of [-1, 1]) distantTree(f.at(i, 0, s * 98), random(1.17, 1.87))
    if (Math.abs(i + 24) > 6.7 && Math.abs(i - 39) > 6.7) {
      for (const x of [-75, -65]) tree(f.at(x, 0, i), 1.08, pick([amber, honey, scarlet]), 0.16, true)
    }
  }

  // The sheltered side of each kerb collects thicker banks of leaves.
  const windrow = (path, len, thick) => {
    for (let i = -len / 2; i < len / 2; i += 5) {
      const o = path.at(0, 0, i)
      for (const s of [-1, 1]) {
        leafLitter(o, s * (r - 0.48), 0, 0.87, 5, 0, thick * 74)
        leafLitter(o, s * (r - 0.15), 0, 0.29, 5, 0, thick * 118)
        leafLitter(o, s * (r + 1.06), 0, 1.62, 5, kerb, thick * 69)
        if (random() > 0.42) leafLitter(o, s * (r - 1.11), 0, 1.95, random(0.5, 4.5), 0, thick * 69)
      }
      leafLitter(o, 0, 0, 6.65, 5, 0, thick * 45)
    }
  }
  windrow(f.at(0, 0, 9), 44, 1.52)
  windrow(f.at(-35, 0, -24, PI / 2), 52, 1.45)
  for (let i = 0; i < 32; i++) {
    const z = random(-95, -84)
    distantTree(f.at(random(-6, 6), 0, z), random(0.86, 1.43))
  }
  for (const z of [-24, 39]) {
    villa(f.at(-112, 0, z, PI / 2), false, true)
    for (let i = 0; i < 6; i++)
      distantTree(f.at(-100 + random(-5, 5), 0, z + random(-6, 6)), random(1.2, 1.8))
  }
  f.box(-121, 3.8, 0, 1.1, 8.6, 242, 0x635c35)
}
