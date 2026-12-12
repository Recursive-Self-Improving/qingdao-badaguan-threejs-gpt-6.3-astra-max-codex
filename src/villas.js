import { PI, TAU, random, cos, sin, pick, tint } from './geometry.js'

const ivory = 0xfff1cf,
  shadow = 0x43332a,
  granite = 0xae9880,
  iron = 0x25383a,
  eave = 0x603320
const towerStone = [1.11, 1.15, 1.23],
  darkStone = [0.82, 0.82, 0.87],
  plaster = [1.72, 1.6, 1.44]
const glass = [0x213437, 0x26373e, 0x28322f, 0x19262c, 0x243b44]

function arch(f, y, radius, depth, width, color, segments = 14) {
  for (let i = 0; i < segments; i++) {
    const a = (PI * i) / segments,
      b = (PI * (i + 1)) / segments
    const l = radius,
      r = radius + width
    f.face('plain', tint(color, random(0.9, 1.02)), [
      [l * cos(a), y + l * sin(a), depth],
      [r * cos(a), y + r * sin(a), depth],
      [r * cos(b), y + r * sin(b), depth],
      [l * cos(b), y + l * sin(b), depth],
    ])
  }
}

function windowFrame(f, w, h, rounded = false, fancy = false, trim = ivory) {
  const r = w / 2,
    y = h - (rounded ? r : 0),
    c = pick(glass)
  const bar = (x, y, w, h, d = 0.115) => f.box(x, y, d, w, h, 0.066, trim)
  f.box(0, y / 2, 0, w + 0.18, y + 0.1, 0.112, shadow)
  f.face('glass', c, [
    [-r, 0, 0.074],
    [r, 0, 0.074],
    [r, y, 0.074],
    [-r, y, 0.074],
  ])
  if (rounded) {
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * PI,
        b = ((i + 1) / 14) * PI
      f.face('glass', c, [
        [0, y, 0.074],
        [r * cos(a), y + r * sin(a), 0.074],
        [r * cos(b), y + r * sin(b), 0.074],
      ])
    }
    arch(f, y, r, 0.07, 0.17, granite)
    arch(f, y, r - 0.06, 0.131, 0.086, trim)
    for (let i = 1; i < 4; i++) {
      const a = (PI * i) / 4
      f.link([0, y, 0.12], [cos(a) * r, y + sin(a) * r, 0.12], 0.026, 0.026, trim, 5)
    }
  } else {
    f.box(0, h + 0.075, 0.062, w + 0.29, 0.115, 0.22, granite)
    if (fancy) f.box(0, h + 0.155, 0.056, w + 0.45, 0.098, 0.28, ivory)
  }
  for (const s of [-1, 1]) {
    if (fancy) f.box(s * (r + 0.09), y * 0.5, 0.02, 0.15, y + 0.06, 0.167, granite)
    bar(s * (r - 0.04), y / 2, 0.085, y + 0.05)
  }
  bar(0, y / 2, 0.064, y)
  bar(0, y, w, 0.087)
  bar(0, y * (rounded ? 0.54 : 0.68), w, 0.063)
  bar(0, 0, w, 0.08)
  f.box(0, -0.074, 0.042, w + 0.36, 0.129, 0.38, trim)
  if (fancy && !rounded) {
    for (let j = 0; j < 2; j++) {
      const a = -r + j * r,
        b = a + r
      f.link([a, y * 0.69, 0.111], [b, y, 0.111], 0.019, 0.019, trim, 4)
      f.link([b, y * 0.69, 0.111], [a, y, 0.111], 0.019, 0.019, trim, 4)
    }
  }
}

function railing(f, w, h, stone = false) {
  const col = stone ? granite : iron
  f.box(0, h, 0, w, 0.087, 0.103, col)
  f.box(0, 0.12, 0, w, 0.049, 0.048, col)
  const count = Math.floor(w / (stone ? 0.35 : 0.19))
  for (let i = 0; i <= count; i++) {
    const x = (i / count - 0.5) * w
    if (stone) {
      f.pole(x, 0, 0, 0.101, 0.074, h * 0.46, granite, 6)
      f.pole(x, h * 0.42, 0, 0.105, 0.055, h * 0.59, granite, 6)
    } else f.box(x, h * 0.5, 0, 0.029, h, 0.029, col)
  }
}

function chimney(f, x, y, z, stone = false) {
  const col = stone ? towerStone : 0xa04d2c
  const tex = stone ? 'stone' : 'plain'
  f.box(x, y, z, 0.82, 2.4, 0.84, col, tex, 2.2)
  f.box(x, y + 1.23, z, 1.07, 0.2, 1.09, granite)
  f.box(x, y + 1.1, z, 0.93, 0.13, 0.98, shadow)
  for (const dx of [-0.21, 0.21])
    f.pole(x + dx, y + 1.33, z, 0.155, 0.13, 0.61, stone ? granite : 0x9e4428, 8)
}

function turret(f) {
  const r = 2.69
  f.block(0, 0, r * 2.08, r * 2.08)
  f.shade(0, 0, 5, 5)
  f.pole(0, -0.1, 0, r + 0.12, r + 0.12, 2.7, darkStone, 48, 'blocks', 3.24)
  f.pole(0, 2.58, 0, r, r, 9.3, towerStone, 48, 'stone', 3.38)
  f.pole(0, 11.86, 0, r + 0.04, r + 0.04, 3.54, darkStone, 48, 'stone', 3.43)
  for (const [y, large] of [
    [0.5, 1],
    [2.5, 0],
    [5.16, 1],
    [7.09, 0],
    [8.46, 0],
    [11.68, 1],
    [14.93, 1],
    [15.42, 0],
  ]) {
    f.pole(0, y - 0.12, 0, r + 0.025, r + 0.176, 0.154, granite, 48)
    f.pole(0, y + 0.024, 0, r + 0.17, r + 0.17, 0.077, 0x746552, 48)
    if (large) f.pole(0, y + 0.094, 0, r + 0.205, r + 0.205, 0.136, 0xc0ad96, 48)
  }
  for (let i = 0; i < 12; i++) {
    const a = (i * TAU) / 12
    const edge = f.at(r * sin(a), 0, r * cos(a), a)
    if (i < 5 || i > 8) {
      if (i % 2 === 0) windowFrame(edge.at(0, 2.72, 0), 0.97, 2.26, true)
      windowFrame(edge.at(0, 5.63, 0), 0.86, i % 2 === 0 ? 1.19 : 1.04, false, true)
      if (i % 2 === 1) {
        windowFrame(edge.at(0, 7.36, 0), 0.88, 0.8)
        windowFrame(edge.at(0, 8.91, 0), 0.99, 2.34, false, true)
      }
    }
    if (i % 2 === 0) {
      windowFrame(edge.at(0, 12.42, 0.035), 1.02, 2.08, true, true, 0x624f3c)
      edge.box(0, 13.13, 0.185, 0.91, 1.33, 0.06, 0x31343a)
      arch(edge, 14.01, 0.5, 0.219, 0.19, 0xc5ac91)
      for (let j = 0; j < 5; j++) edge.box(0, 12.7 + j * 0.24, 0.229, 0.92, 0.048, 0.077, 0x594a3b)
    }
    edge.box(0, 14.83, 0.061, 0.17, 0.25, 0.29, granite)
    edge.box(0, 15.92, -0.041, 0.75, 0.86, 0.46, towerStone, 'stone', 3.24)
    edge.box(0, 16.365, -0.041, 0.84, 0.114, 0.54, 0xc0ad97)
    edge.pole(0, 16.42, -0.19, 0.028, 0.028, 0.57, iron, 5)
    const p0 = [r - 0.19, 16.98, 0],
      p1 = [(r - 0.19) * cos(TAU / 12), 16.98, (r - 0.19) * sin(TAU / 12)]
    f.at(0, 0, 0, a).link(p0, p1, 0.023, 0.023, iron, 5)
  }
  f.pole(0, 15, 0, 0.049, 0.023, 3.1, iron, 7)
}

export function huashi(f) {
  const w = 15,
    d = 10,
    h = 11.21
  f.block(0, 0, w, d)
  f.shade(0, 0, w * 0.85, d * 0.91, 0.94)
  f.box(0, h / 2, 0, w, h, d, towerStone, 'stone', 3.44, false)
  f.box(0, 1.07, 0, w + 0.31, 2.14, d + 0.31, darkStone, 'blocks', 3.25)
  for (const [y, s, t, col] of [
    [2.21, 0.42, 0.18, granite],
    [5.29, 0.34, 0.21, granite],
    [8.6, 0.24, 0.14, granite],
    [10.78, 0.47, 0.33, darkStone],
    [11, 0.77, 0.24, granite],
    [11.56, 0.41, 0.19, granite],
  ]) {
    f.box(0, y, 0, w + s, t, d + s, col, col === darkStone ? 'blocks' : 'plain')
  }
  f.box(0, 11.32, 0, w, 0.51, d, towerStone, 'stone', 3.32)
  for (let side = 0; side < 4; side++) {
    const width = side % 2 ? d : w
    const front = f.at(0, 0, 0, (side * PI) / 2).at(0, 0, side % 2 ? w / 2 : d / 2)
    for (let x = -width / 2 + 1.18; x < width / 2 - 0.6; x += 2.56) {
      if (!side && (Math.abs(x + 1.29) < 1.2 || x > 1.3)) continue
      windowFrame(front.at(x, 2.55, 0), 1.31, 2.35, true, true)
      windowFrame(front.at(x, 5.92, 0), 1.26, 2.23, false, true)
      windowFrame(front.at(x, 8.99, 0), 1.26, 1.49)
    }
    for (let x = -width / 2 + 0.24; x <= width / 2; x += 0.74)
      front.box(x, 10.5, 0, 0.175, 0.26, 0.4, granite)
  }
  for (let i = 0; i < 2; i++) chimney(f, -5.7 + i * 10.4, 12.16, -2.61, true)
  chimney(f, -3.3, 11.92, 2.52, true)
  const wing = f.at(-5.41, 0, 4)
  wing.block(0, 0, 6.18, 6.18)
  wing.pole(0, 0, 0, 3.16, 3.16, 10.52, towerStone, 8, 'stone', 3.7)
  for (const y of [2.28, 5.36, 9.81, 10.51]) wing.pole(0, y, 0, 3.26, 3.34, 0.235, granite, 8)
  for (let j = -2; j < 3; j++) {
    const face = wing.at(0, 0, 0, PI / 8 + (j * PI) / 4).at(0, 0, 2.93)
    windowFrame(face.at(0, 2.8, 0), 1.43, 2.06, true, true)
    windowFrame(face.at(0, 6.17, 0), 1.28, 2.79, false, true)
  }
  const front = f.at(-1.37, 0, 5)
  front.block(0, 1.66, 3.96, 3.72)
  windowFrame(front.at(0, 5.76, 0.04), 2.02, 2.44, true, true)
  front.box(0, 3.52, 0.18, 2.29, 2.79, 0.32, 0x532e1c)
  for (let i = 0; i < 9; i++) front.box(0, 2.24 - i * 0.255, 0.64 + i * 0.32, 3.44, 0.27, 1.32, 0x998473)
  front.box(0, 5.39, 0.82, 4.15, 0.28, 2.09, granite)
  railing(front.at(0, 5.55, 1.8), 4.12, 0.8, true)
  for (const x of [-1.76, 1.76]) {
    front.pole(x, 1.99, 1.67, 0.17, 0.17, 3.28, granite)
    front.box(x, 5.01, 1.67, 0.61, 0.41, 0.63, granite)
  }
  turret(f.at(3.78, 0, 4.78))
}

// Roof overhangs, fascias and ridges are separate from the stucco gables.
function gable(f, w, d, y, rise, color, trim) {
  const l = w / 2 + 0.36,
    z = d / 2 + 0.37
  const run = Math.hypot(l, rise)
  for (const s of [-1, 1]) {
    const end = f.at(0, y, 0, s === 1 ? 0 : PI)
    end.face('plain', color, [
      [-l, 0, d / 2],
      [l, 0, d / 2],
      [0, rise, d / 2],
    ])
    for (const sign of [-1, 1]) {
      end.link([sign * l, -0.08, z], [0, rise - 0.06, z], 0.145, 0.145, trim, 5)
      end.link([sign * l, -0.24, z], [0, rise - 0.22, z], 0.083, 0.083, eave, 5)
    }
    end.face(
      'roof',
      [1, 0.74, 0.72],
      [
        [l, 0, z],
        [l, 0, -z],
        [0, rise, -z],
        [0, rise, z],
      ],
      d / 3.5,
      run / 3.5,
    )
    end.box(l, -0.07, 0, 0.18, 0.22, z * 2, trim)
  }
  f.link([0, y + rise, -z], [0, y + rise, z], 0.138, 0.138, 0xba512d, 8)
}

export function villa(f, special = false, far = false) {
  const color = special ? 0x65aaa1 : pick([0xffce97, 0xe29d77, 0xfccd94, 0xefd6a4, 0xf5bd84, 0xf7dfb4])
  const trim = special ? 0xfff8de : ivory
  const w = special ? 13 : random(10, 14),
    h = special ? 7.46 : random(6.6, 7.6),
    d = 9.4
  f.block(0, 0, w, d)
  f.shade(0, 0, w * 0.86, d)
  f.box(0, h / 2, 0, w, h, d, color)
  f.box(0, 0.63, 0, w + 0.22, 1.26, d + 0.23, plaster, 'blocks', 2.45)
  f.box(0, h - 0.23, 0, w + 0.33, 0.185, d + 0.33, trim)
  f.box(0, 4.05, 0, w + 0.13, 0.147, d + 0.13, trim)
  gable(f.at(0, 0, 0, PI / 2), d, w, h, special ? 2.36 : 3.16, color, trim)
  chimney(f, -w * 0.31, h + 2.35, -1.69)
  const gableWidth = special ? 4.65 : 4.19
  const front = f.at(w * 0.231, 0, d * 0.253)
  const top = h + (special ? 1.46 : 0.28)
  front.box(0, top / 2, 0, gableWidth, top, 7.74, color)
  front.box(0, 0.66, 0, gableWidth + 0.17, 1.32, 7.99, darkStone, 'stone')
  gable(front, gableWidth, 7.74, top, special ? 4 : 2.6, color, trim)
  front.block(0, 0, gableWidth, 7.86)
  const bay = front.at(0, 0, 3.87)
  for (const x of [-1, 1]) bay.box(x * (gableWidth / 2 - 0.047), top / 2, 0, 0.13, top, 0.11, trim)
  for (const y of [1.73, 5.05]) {
    windowFrame(bay.at(0, y, 0), 1.59, 2.04, !special, special)
    if (special) railing(bay.at(0, y - 0.09, 0.251), 1.99, 0.43)
  }
  if (special) {
    bay.box(0, 4.45, 0, 1.49, 0.77, 0.135, trim)
    for (let j = -1; j < 2; j++) bay.box(j * 0.21, 8.48, 0.06, 0.098, 2.23 - Math.abs(j) * 0.81, 0.08, trim)
    bay.box(0, 8.83, 0.048, 1.26, 0.18, 0.09, trim)
    for (const s of [-1, 1]) windowFrame(front.at(s * 2.33, 5.41, 3.02, (s * PI) / 2), 1.2, 1.97)
  } else windowFrame(bay.at(0, h - 0.19, 0.06), 1.1, 1.69, true)
  for (let j = 0; j < (far ? 1 : 4); j++) {
    const side = f.at(0, 0, 0, (j * PI) / 2).at(0, 0, j % 2 ? w / 2 : d / 2)
    const width = j % 2 ? d : w
    const num = j % 2 ? 3 : 4
    for (let i = 0; i < num; i++) {
      const x = ((i + 0.5 - num / 2) * width) / num
      if (j === 0 && x > 0) continue
      windowFrame(side.at(x, h - 2.81, 0), 1.61, 1.99, special && j === 0)
      if (j === 0 && i === 1) {
        side.block(x, 1.64, 2.84, 3.41)
        side.box(x, 2.31, 0.044, 1.73, 2.75, 0.15, 0x633621)
        for (let k = 0; k < 6; k++) side.box(x, 0.98 - k * 0.175, 1.14 + k * 0.27, 2.75, 0.18, 1.99, 0xc4b19a)
      } else windowFrame(side.at(x, 1.55, 0), 1.52, 1.94)
    }
  }
  f.box(-w / 4, 4.19, d / 2 + 0.81, w * 0.61, 0.41, 2.24, color)
  f.box(-w / 4, 4.41, d / 2 + 0.81, w * 0.63, 0.16, 2.33, trim)
  railing(f.at(-w / 4, 4.48, d * 0.5 + 1.96), w * 0.59, 0.78)
  for (let i = 0; i < 3; i++) {
    const x = -w * 0.5 + 1.2 + i * w * 0.173
    f.pole(x, 0.34, d / 2 + 1.61, 0.175, 0.164, 3.82, trim)
    f.block(x, d / 2 + 1.61, 0.35, 0.35)
  }
}
