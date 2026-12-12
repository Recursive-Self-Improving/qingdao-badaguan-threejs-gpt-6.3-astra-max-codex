import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
import { strict as assert } from 'node:assert'
import { fileURLToPath } from 'node:url'

const root = new URL('../', import.meta.url)
const folder = new URL('.screenshots/', root)
await mkdir(folder, { recursive: true })
const problems = []
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })

async function openView(width, height, touch = false) {
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: touch,
    isMobile: touch,
    offline: true,
    reducedMotion: touch ? 'no-preference' : 'reduce',
  })
  page.on('console', (m) => {
    if (m.type() === 'error' || /INVALID_(OPERATION|VALUE)/.test(m.text())) problems.push(m.text())
  })
  page.on('pageerror', (err) => problems.push(err.message))
  page.on('requestfailed', (req) => problems.push(req.url().slice(0, 200)))
  await page.goto(new URL('dist/Badaguan.html', root).href)
  await page.waitForSelector('body.ready', { timeout: 20000 })
  await page.waitForFunction(() => Array.from(document.images).every((i) => i.naturalWidth > 0))
  assert.equal(await page.locator('#spots .spot').count(), 4)
  assert.equal(await page.locator('#spots [aria-current=true]').textContent(), '花石樓')
  return page
}
async function capture(page, name) {
  await page.waitForTimeout(600)
  const path = fileURLToPath(new URL(name + '.jpg', folder))
  const shot = await page.screenshot({ path, quality: 94 })
  assert(shot.length > 30000, 'Scene should not be blank')
  console.log(name, shot.length)
  return shot
}
try {
  const page = await openView(1440, 900)
  const angle = () => page.locator('#rose').getAttribute('style')
  const first = await capture(page, 'Badaguan')
  await page.keyboard.press('h')
  assert(await page.locator('#hud').isHidden())
  await page.keyboard.press('h')
  await page.keyboard.down('w')
  await page.waitForTimeout(970)
  await page.keyboard.up('w')
  const walked = await capture(page, 'movement')
  assert(!first.equals(walked))
  const start = await angle()
  await page.mouse.move(684, 350)
  await page.mouse.down()
  await page.mouse.move(914, 330)
  await page.mouse.up()
  await page.waitForFunction((a) => document.querySelector('#rose').getAttribute('style') !== a, start)
  await page.mouse.wheel(0, -195)
  await capture(page, 'rotated')
  await page.locator('#compass').click()
  await page.waitForFunction(() => document.querySelector('#rose').style.transform === 'rotate(0rad)')
  await page.keyboard.press('ArrowLeft')
  await page.waitForFunction(() => document.querySelector('#rose').style.transform !== 'rotate(0rad)')
  await page.locator('#audio').click()
  await page.waitForSelector('#audio[aria-pressed=true]')
  await page.locator('#audio').click()
  await page.waitForSelector('#audio[aria-pressed=false]')
  await page.locator('#guide').click()
  assert(await page.locator('dialog').isVisible())
  await page.keyboard.press('Escape')
  if (await page.locator('#fullscreen').isVisible()) {
    await page.locator('#fullscreen').click()
    await page.waitForFunction(() => !!document.fullscreenElement)
    await page.locator('#fullscreen').click()
    await page.waitForFunction(() => !document.fullscreenElement)
  }
  for (const [index, name] of ['avenue', 'villa', 'coast'].entries()) {
    await page
      .locator('#spots .spot')
      .nth(index + 1)
      .click()
    assert.equal(
      await page
        .locator('#spots .spot')
        .nth(index + 1)
        .getAttribute('aria-current'),
      'true',
    )
    await capture(page, name)
  }
  await page.keyboard.press('1')
  for (const [i, title] of [
    [2, '黃昏'],
    [0, '清晨'],
  ]) {
    await page.locator('#daylight').click()
    await page.locator('#times button').nth(i).click()
    assert.equal(await page.locator('#daylight span').textContent(), title)
    await capture(page, 'light-' + i)
  }
  await page.close()
  const phone = await openView(390, 844, true)
  const before = await capture(phone, 'mobile')
  const joystick = await phone.locator('#joystick').boundingBox()
  assert(joystick.width > 40)
  const session = await phone.context().newCDPSession(phone)
  const touch = (type, points) => session.send('Input.dispatchTouchEvent', { type, touchPoints: points })
  const point = { x: joystick.x + joystick.width / 2, y: joystick.y + 4 }
  await touch('touchStart', [point])
  await phone.waitForTimeout(800)
  await touch('touchEnd', [])
  const after = await capture(phone, 'mobile-walk')
  assert(!before.equals(after))
  const prev = await phone.locator('#rose').getAttribute('style')
  await touch('touchStart', [{ x: 146, y: 358 }])
  await touch('touchMove', [{ x: 258, y: 385 }])
  await touch('touchEnd', [])
  await phone.waitForFunction((a) => document.querySelector('#rose').getAttribute('style') !== a, prev)
  await phone.locator('#spots button').last().tap()
  await phone.waitForFunction(
    () => document.querySelector('#spots button:last-child').getAttribute('aria-current') === 'true',
  )
  await capture(phone, 'mobile-coast')
  assert.deepEqual(problems, [])
  console.log('Offline navigation and control checks passed')
} finally {
  await browser.close()
  if (problems.length) console.error(problems)
}
