// A small frame-time meter for the Debug section. It runs only while it is switched on.

let raf = 0
let el: HTMLDivElement | null = null

/** Starts or stops the meter. */
export function setMeter(on: boolean) {
  if (typeof document === 'undefined') return
  cancelAnimationFrame(raf)
  el?.remove()
  el = null
  if (!on) return
  el = document.createElement('div')
  el.className = 'tw-meter'
  el.setAttribute('aria-hidden', 'true')
  el.innerHTML = '<b>– fps</b><span>– ms</span><canvas width="120" height="28"></canvas>'
  document.body.appendChild(el)
  const [fpsEl, msEl] = [el.querySelector('b')!, el.querySelector('span')!]
  const ctx = el.querySelector('canvas')!.getContext('2d')!
  const times: number[] = []
  let last = performance.now()
  let shown = last
  let worst = 0
  const tick = (now: number) => {
    const dt = now - last
    last = now
    times.push(dt)
    if (times.length > 120) times.shift()
    worst = Math.max(worst, dt)
    if (now - shown > 250) {
      const avg = times.reduce((a, b) => a + b, 0) / times.length
      fpsEl.textContent = `${Math.round(1000 / avg)} fps`
      msEl.textContent = `${avg.toFixed(1)} ms · worst ${worst.toFixed(0)}`
      worst = 0
      shown = now
      ctx.clearRect(0, 0, 120, 28)
      ctx.fillStyle = 'rgba(14,14,15,0.12)'
      ctx.fillRect(0, 28 - (16.7 / 50) * 28, 120, 1)
      times.forEach((t, i) => {
        const h = Math.min(28, (t / 50) * 28)
        ctx.fillStyle = t > 20 ? '#f73c3c' : '#0e0e0f'
        ctx.fillRect(i, 28 - h, 1, h)
      })
    }
    raf = requestAnimationFrame(tick)
  }
  raf = requestAnimationFrame(tick)
}
