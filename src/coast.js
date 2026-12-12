import { distantTree } from './garden.js'
import { PI, TAU, sin, cos, random, pick, tint } from './geometry.js'

function boulder(f, r, h) {
  const count = 7,
    base = [],
    crown = []
  const color = tint([1.51, 1.31, 1.29], random(0.85, 1.3))
  const top = [0, h + 0.16 * r, 0]
  for (let i = 0; i < count; i++) {
    const a = (TAU * i) / count
    const radius = random(0.58, 1.13) * r
    base.push([cos(a) * radius, -0.47, sin(a) * radius])
    crown.push([cos(a + 0.12) * radius * 0.76, h * random(0.69, 1.02), sin(a + 0.12) * radius * 0.7])
  }
  for (let i = 0; i < count; i++) {
    const j = (i + 1) % count
    f.face('rock', color, [base[j], base[i], crown[i], crown[j]], 0.58, 0.7)
    f.face('rock', color, [crown[j], crown[i], top], 0.66, 0.47)
  }
}

function sailboat(f, size) {
  const h = 7.6 * size
  for (const s of [-1, 1]) {
    const shape = [
      [-2.25 * size, 0.14 * size, 0],
      [1.71 * size, 0.14 * size, 0],
      [2.83 * size, 0.87 * size, 0],
      [-2.65 * size, 0.74 * size, 0.14 * s],
    ]
    const hull = shape.map(([x, y, z], i) => [x, y, z + (i < 2 ? 0.51 : 0.74) * s * size])
    f.face('plain', 0xfff8ea, hull)
    f.face('plain', 0x2d4258, [
      hull[0],
      hull[1],
      [2.12 * size, 0.37 * size, s * 0.68 * size],
      [-2.39 * size, 0.35 * size, s * 0.69 * size],
    ])
    f.face('plain', 0xecddc5, [hull[1], shape[1], shape[2], hull[2]])
    f.face('plain', 0xecddc5, [hull[0], shape[0], shape[3], hull[3]])
  }
  f.box(-0.25 * size, 0.83 * size, 0, 1.86 * size, 0.39 * size, 1.02 * size, 0xeee7d5)
  f.box(-0.25 * size, 0.93 * size, 0, 1.54 * size, 0.13 * size, 1.06 * size, 0x324751)
  f.link([-2.47 * size, 0.72 * size, 0], [0, h - 0.2, 0], 0.014, 0.014, 0x443630)
  f.link([0, h * 0.145, 0], [2.83 * size, h * 0.145, 0], 0.038, 0.038, 0x453531)
  f.pole(0, 0, 0, 0.043 * size, 0.043 * size, h + 0.1, 0x463c32, 6)
  f.face('plain', 0xfffbe5, [
    [0.146, h * 0.15, 0],
    [size * 2.83, h * 0.15, 0.22],
    [0.146, h, 0.05],
  ])
  f.face('plain', 0xfff1de, [
    [-0.079, h * 0.19, 0],
    [-size * 2.43, h * 0.19, 0.22],
    [-0.079, h * 0.87, 0],
  ])
  f.face('plain', 0xe05127, [
    [0, h * 0.93, 0],
    [1.02 * size, h, 0.11],
    [0, h + 0.06, 0],
  ])
}

export const boats = [
  [54, -27.5, 1.23, -0.8],
  [29, 51, 1.27, 1.07],
  [67, -12, 0.77, -1.13],
  [85, 27, 0.56, 1.34],
  [51, -45, 0.97, -0.45],
]

export function coastline(f) {
  f.face(
    'rock',
    [1.45, 1.12, 1.1],
    [
      [8, 0.08, 105],
      [12, -2.14, 105],
      [12, -2.14, -105],
      [8, 0.08, -105],
    ],
    1.54,
    39,
  )
  for (let i = 0; i < 335; i++) {
    const z = random(-104, 104)
    const x = random(8.15, 14.4) + 1.55 * sin(z * 0.134)
    const r = random(0.45, 2.54)
    boulder(
      f.at(Math.max(8 + r * 0.44, x), -2.37, z, random(0, PI)),
      r,
      random(0.27, 1.17) + Math.max(0, 11 - x) * 0.31,
    )
  }
  for (const [x, z, r, a] of boats) sailboat(f.at(x, -2.205, z, a), r)
  for (const [x, z, len, y, dir] of [
    [56, -238, 373, 28, -0.2],
    [83, -138, 172, 10, -0.23],
    [32, 181, 213, 17, 0.15],
    [189, 98, 142, 12, 1.9],
    [159, -114, 90, 8, 1.03],
  ]) {
    const hill = f.at(x, -2.4, z, dir)
    let lastY = 0.1
    for (let i = 1; i <= 164; i++) {
      const u = i / 164
      const k = (u - 0.5) * len
      const height =
        Math.pow(sin(u * PI), 0.64) *
        y *
        (0.7 + 0.23 * sin(u * 13) + 0.14 * sin(u * 23) + 0.053 * sin(u * 65) + random(-0.052, 0.052))
      hill.face(
        'plain',
        len > 205 ? 0x87a5b7 : 0x496b7d,
        [
          [k - len / 164, 0, 0],
          [k, 0, 0],
          [k, height, 0],
          [k - len / 164, lastY, 0],
        ],
        1,
        1,
        [0, 0, 1],
      )
      lastY = height
    }
  }
  for (const s of [-1, 1]) {
    const ridge = f.at(7, -2.49, s * 109, s * 0.3)
    for (let j = 0; j < 154; j++) {
      const x = random(-46, 74),
        h = (1 - x / 80) * 2.1
      boulder(ridge.at(x, 0, random(-5, 5)), random(2.2, 5.6), random(1.13, 1.71) * h)
      if (j % 8 === 0 && x < 34) {
        const house = ridge.at(x, 0, s * 7)
        house.box(0, h * 1.35, 0, 6, 6, 5, pick([0xeed4b5, 0xf9e4c3, 0xe0cab4]))
        house.pole(0, h * 1.35 + 3, 0, 5.25, 0.25, 2.7, 0xa33621, 4)
      } else if (x < 55) {
        distantTree(ridge.at(x, h * 0.64, s * random(0, 5)), random(0.41, 1.14) * (1 - x / 66))
      }
    }
  }
}
