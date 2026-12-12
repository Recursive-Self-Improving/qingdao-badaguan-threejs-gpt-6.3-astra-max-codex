import { times } from './light.js'
import { stops } from './walk.js'
import { PI, sin, cos } from './geometry.js'

const get = (id) => document.getElementById(id)
const icon = (button, id) => button.querySelector('use').setAttribute('href', '#' + id)
const makeIcon = (id) => '<svg aria-hidden="true"><use href="#' + id + '"/></svg>'

export function interfaceLayer(audio, reducedMotion) {
  const menu = get('times')
  const toggle = get('daylight')
  const guide = document.querySelector('dialog')
  // A fast pan can suppress the browser's subsequent synthetic click.
  // Handle a tap that ends over its original button exactly once.
  for (const scope of [get('hud'), guide]) {
    scope.addEventListener(
      'touchend',
      (event) => {
        const button = event.target.closest('button')
        if (!button || event.touches.length || !event.cancelable) return
        const { clientX, clientY } = event.changedTouches[0]
        if (document.elementFromPoint(clientX, clientY)?.closest('button') === button) {
          event.preventDefault()
          button.click()
        }
      },
      { passive: false },
    )
  }
  const rose = get('rose')
  const veil = get('transition')
  const spots = get('spots')
  let previous,
    running = false
  function conceal() {
    menu.hidden = true
    toggle.setAttribute('aria-expanded', 'false')
  }
  function fade(action) {
    if (running) return
    if (reducedMotion) {
      action()
      return
    }
    running = true
    const fadeIn = veil.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 145, fill: 'forwards' })
    fadeIn.onfinish = () => {
      action()
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          fadeIn.cancel()
          veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, easing: 'ease-out' })
          running = false
        }),
      )
    }
  }
  function select(index) {
    conceal()
    fade(() => ui.onSelect(index))
  }
  function activate(i) {
    Array.from(spots.children).forEach((el, j) => el.setAttribute('aria-current', i === j))
  }
  for (const [i, stop] of stops.entries()) {
    const button = document.createElement('button')
    button.className = 'spot'
    button.innerHTML =
      '<img alt="" src="' +
      new URL(`./assets/views/${stop.image}.webp`, import.meta.url).href +
      '"><span>' +
      stop.title +
      '</span>'
    button.setAttribute('aria-label', '前往' + stop.title)
    button.onclick = () => select(i)
    spots.append(button)
  }
  function daylight(i) {
    icon(toggle, times[i].icon)
    toggle.querySelector('span').textContent = times[i].title
    Array.from(menu.children).forEach((b, k) => b.setAttribute('aria-pressed', i === k))
    ui.onTime(i)
    conceal()
  }
  for (const [i, time] of times.entries()) {
    const btn = document.createElement('button')
    btn.innerHTML = makeIcon(time.icon) + time.title + makeIcon('tick')
    btn.setAttribute('aria-pressed', i === 1)
    btn.onclick = () => daylight(i)
    menu.append(btn)
  }
  toggle.onclick = () => {
    if (!menu.hidden) conceal()
    else {
      menu.hidden = false
      toggle.setAttribute('aria-expanded', 'true')
    }
  }
  document.addEventListener('pointerdown', (e) => {
    if (!e.target.closest('.time-picker')) conceal()
  })
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') conceal()
  })
  const volume = get('audio')
  volume.onclick = async () => {
    const active = await audio.toggle()
    volume.setAttribute('aria-pressed', active)
    volume.setAttribute('aria-label', active ? '關閉環境音' : '開啟環境音')
    icon(volume, active ? 'volume' : 'mute')
  }
  const fullscreen = get('fullscreen')
  if (!document.fullscreenEnabled) fullscreen.hidden = true
  fullscreen.onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      fullscreen.hidden = true
    }
  }
  document.addEventListener('fullscreenchange', () => {
    const active = !!document.fullscreenElement
    icon(fullscreen, active ? 'collapse' : 'expand')
    fullscreen.setAttribute('aria-label', active ? '退出全螢幕' : '進入全螢幕')
  })
  get('hints').onclick = get('guide').onclick = () => guide.showModal()
  get('close').onclick = () => guide.close()
  guide.onclick = (e) => {
    if (e.target !== guide) return
    const r = guide.getBoundingClientRect()
    if (e.clientX < r.x || e.clientX > r.right || e.clientY < r.y || e.clientY > r.bottom) guide.close()
  }
  let ticks = ''
  const labels = []
  for (let i = 0; i < 60; i++) {
    const a = (PI * i) / 30
    const x = sin(a),
      y = -cos(a)
    if (i % 15 === 0) {
      const tx = 48 + x * 34,
        ty = 48 + y * 34
      ticks += '<text x="' + tx + '" y="' + ty + '">' + 'NESW'[i / 15] + '</text>'
      labels.push([tx, ty])
    } else if (i % 15 > 1 && i % 15 < 14) {
      const r = i % 5 ? 39.75 : 36.4
      ticks +=
        '<path d="M' + (48 + x * r) + ' ' + (48 + y * r) + 'L' + (48 + x * 42) + ' ' + (48 + y * 42) + '"/>'
    }
  }
  get('ticks').innerHTML = ticks
  get('compass').onclick = () => ui.onNorth()
  const cardinals = rose.querySelectorAll('text')
  function orient(angle) {
    if (angle === previous) return
    previous = angle
    rose.style.transform = 'rotate(' + angle + 'rad)'
    cardinals.forEach((text, i) => {
      text.setAttribute('transform', 'rotate(' + (-angle * 180) / PI + ' ' + labels[i].join(' ') + ')')
    })
  }
  const ui = { activate, select, orient, guiding: () => guide.open }
  return ui
}
