// A continuous sea bed and a lighter gust layer. Each comes from a separate
// coloured-noise filter with a different period, so the swell does not loop.
export function ambience() {
  let context,
    master,
    shore,
    active = false
  const waves = []
  function initialize() {
    context = new AudioContext()
    master = context.createGain()
    master.gain.value = 0
    master.connect(context.destination)
    shore = context.createGain()
    shore.connect(master)
    function layer(cutoff, quality, period, gain, target) {
      const samples = context.createBuffer(1, context.sampleRate * 6, context.sampleRate)
      const data = samples.getChannelData(0)
      for (let j = 0; j < data.length; j++) data[j] = Math.random() * 2 - 1
      const filter = context.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = cutoff
      filter.Q.value = quality
      const noise = context.createBufferSource()
      noise.buffer = samples
      noise.loop = true
      const amp = context.createGain()
      noise.connect(filter).connect(amp).connect(target)
      waves.push({ amp, period, gain })
      noise.start()
    }
    layer(240, -0.9, 8.7, 0.32, master)
    layer(1340, -1.2, 5.3, 0.16, shore)
    layer(3300, -2.5, 6.2, 0.056, shore)
    layer(560, -2.2, 11.1, 0.19, master)
  }
  function update(x) {
    if (!active) return
    const t = context.currentTime
    shore.gain.setTargetAtTime(0.17 + Math.min(1, Math.exp((x - 6) / 12)), t, 0.34)
    for (const { amp, period, gain } of waves) {
      const pulse = 0.47 + 0.24 * Math.sin((t / period) * 6.283) + 0.21 * Math.sin((t / period) * 8.46)
      amp.gain.setTargetAtTime(gain * pulse, t, 0.19)
    }
  }
  const fade = () =>
    master.gain.setTargetAtTime(active && !document.hidden ? 0.48 : 0, context.currentTime, 0.25)
  document.addEventListener('visibilitychange', () => context && fade())
  async function toggle() {
    if (!context) initialize()
    await context.resume()
    active = !active
    fade()
    return active
  }
  return { toggle, update }
}
