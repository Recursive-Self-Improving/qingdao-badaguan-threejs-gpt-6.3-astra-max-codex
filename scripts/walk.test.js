import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Frame } from '../src/geometry.js'
import { step } from '../src/walk.js'

test('walking diagonally into a stone wall retains motion along the street', () => {
  const walls = []
  const f = new Frame({ obstacles: walls }, [-6.9, 0, 0], Math.PI / 2)
  f.block(0, 0, 22, 0.49)
  const p = { x: -6.3, z: 0 }
  for (let i = 0; i < 50; i++) step(p, -0.08, -0.06, walls)
  assert.ok(p.x > -6.35 && p.x < -6.3)
  assert.ok(Math.abs(p.z + 3) < 1e-6)
})

test('the camera stays outside rotated villa walls', () => {
  const walls = []
  const f = new Frame({ obstacles: walls }, [-18, 0, -3], Math.PI * 0.24)
  f.block(0, 0, 11, 8)
  const [x, , z] = f.point([0, 0, 5])
  const p = { x, z }
  const [dx, , dz] = f.vector([0, 0, -0.08])
  for (let i = 0; i < 120; i++) step(p, dx, dz, walls)
  assert.ok(Math.abs(Math.hypot(p.x + 18, p.z + 3) - 4.31) < 1e-6)
})

test('the seafront rail bounds the promenade', () => {
  const p = { x: 7, z: -3 }
  for (let i = 0; i < 70; i++) step(p, 0.1, 0.1, [])
  assert.equal(p.x, 7.27)
  assert.ok(Math.abs(p.z - 4) < 1e-6)
})
