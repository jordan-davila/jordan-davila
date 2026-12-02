import gsap from 'gsap'
import { BEND_SEGMENTS, bendAt, bendKnots } from '@/lib/ink/bend'

/** How a hanging scroll lets go, falls open, inks in and bends like cloth: seconds (the fall for a 600 px scroll), shares of its height, degrees. */
export const HANG_TUNING = {
  // It lets go when its leading edge crosses this share of the viewport: sideways on the desktop sheet, down the page on phones.
  near: 0.94,
  nearPhone: 0.9,
  // The pin pops, the scroll falls open under its own weight (a longer one falls longer), runs a little past its length and settles.
  pin: 0.16,
  fall: 0.8,
  overshoot: 0.028,
  bounce: 0.13,
  settle: 0.55,
  // The ink starts as the scroll reaches its length, from this progress (the reveal's first share shows no ink), quick then drying.
  inkFrom: 0.2,
  ink: 1.8,
  inkEase: 'power2.out',
  // The push: a damped spring (Hz and damping ratio at weight 1) sets the bottom's angle toward the velocity times the gain (degrees per viewport per second), at most `max`.
  frequency: 0.7,
  damping: 0.38,
  gain: 6,
  gainPhone: 4,
  max: 9,
  // Down the paper: the angle at depth s is s^curl of the push felt there, and the push takes `travel` seconds to run from the rod to the bottom.
  curl: 1.4,
  travel: 0.32,
  // The soft wave that runs down the paper while it moves: degrees at the bottom at full push, waves per second, paper lengths per wave.
  flutter: 2.2,
  flutterRate: 0.9,
  flutterLength: 1.15,
  // The faint shade across the curve: per degree of bend between neighbours, and at the crest of the wave.
  shadeBend: 0.09,
  shadeWave: 0.55,
  // Seconds constant of the velocity's smoothing.
  smoothing: 0.08,
}

type Scroll = {
  el: HTMLElement; weight: number; phase: 'rolled' | 'falling' | 'open'; due: boolean
  u: number; ink: number; push: number; spin: number; felt: Float64Array; wave: number; timeline: gsap.core.Timeline | null; written: string
}

const RAD = Math.PI / 180
const scrolls = new Map<HTMLElement, Scroll>()
let observer: IntersectionObserver | null = null
let reduced: MediaQueryList | null = null
let track: Element | null = null
let lastAt = Number.NaN, speed = 0, clock = 0
const angles = new Float64Array(BEND_SEGMENTS), shades = new Float64Array(BEND_SEGMENTS + 1), knots = new Float32Array(4 * (BEND_SEGMENTS + 1)), end = { x: 0, y: 0, angle: 0 }

// The paper's shape from the push felt down its length and the wave; then what the DOM rods and the ink stage share, written only when it changes.
const write = (s: Scroll): void => {
  const T = HANG_TUNING, u = Math.max(0, s.u), roll = Math.sqrt(Math.max(0, 1 - Math.min(1, u))), stretch = Math.max(1, u)
  const wind = Math.min(1, Math.abs(s.push) / (0.6 * T.max)) * Math.min(1, u)
  for (let k = 1; k <= BEND_SEGMENTS; k++) {
    const d = k / BEND_SEGMENTS, phase = 2 * Math.PI * (s.wave - d / T.flutterLength)
    angles[k - 1] = (Math.pow(d, T.curl) * s.felt[k] + T.flutter * wind * Math.pow(d, 1.2) * Math.sin(phase)) * RAD
    shades[k] = T.shadeWave * wind * Math.pow(d, 1.2) * Math.cos(phase)
  }
  shades[0] = 0
  // Where the paper curves it turns from the light: the change of angle across each knot, in degrees.
  const theta = (k: number): number => (k <= 0 ? 0 : angles[Math.min(BEND_SEGMENTS, k) - 1])
  for (let k = 1; k <= BEND_SEGMENTS; k++) shades[k] += T.shadeBend * Math.abs(theta(k + 1) - theta(k - 1)) / RAD / (k < BEND_SEGMENTS ? 2 : 1)
  bendKnots(angles, shades, knots)
  bendAt(knots, Math.min(1, u), end)
  const bend = Array.from(angles, (a) => (a / RAD).toFixed(3)).join(' ') + ' / ' + Array.from(shades, (v) => v.toFixed(3)).join(' ')
  const values = [u.toFixed(4), roll.toFixed(3), s.ink.toFixed(4), (end.x * stretch).toFixed(4), (end.y * stretch).toFixed(4), (end.angle / RAD).toFixed(3)]
  const key = values.join(' ') + bend
  if (key === s.written) return
  s.written = key
  const style = s.el.style
  style.setProperty('--ink-unroll', values[0]); style.setProperty('--hang-roll', values[1]); style.setProperty('--ink-progress', values[2])
  style.setProperty('--hang-ex', values[3]); style.setProperty('--hang-ey', values[4]); style.setProperty('--hang-tilt', values[5]); style.setProperty('--ink-bend', bend)
}

const flat = (s: Scroll): void => { s.push = 0; s.spin = 0; s.felt.fill(0) }

const open = (s: Scroll): void => {
  s.timeline?.kill(); s.timeline = null
  s.due = false; s.u = 1; s.ink = 1; flat(s); s.phase = 'open'; s.el.dataset.hang = 'open'
}

const release = (s: Scroll): void => {
  const T = HANG_TUNING
  s.due = false; s.phase = 'falling'; s.el.dataset.hang = 'falling'
  const long = Math.sqrt(Math.max(0.4, s.el.offsetHeight / 600))
  s.timeline = gsap.timeline({ onComplete: () => { s.phase = 'open'; s.el.dataset.hang = 'open'; s.timeline = null } })
    .to(s, { u: 1, duration: T.fall * long, ease: 'power2.in' }, T.pin)
    .addLabel('open')
    .to(s, { u: 1 + T.overshoot, duration: T.bounce, ease: 'power2.out' }, 'open')
    .to(s, { u: 1, duration: T.settle, ease: 'sine.inOut' })
    .fromTo(s, { ink: T.inkFrom }, { ink: 1, duration: T.ink, ease: T.inkEase, immediateRender: false }, 'open')
}

// Every frame: let go of the scrolls that came close, push the others with the scroll's velocity and let the push run down the paper, write what changed.
const tick = (_time: number, deltaMs: number): void => {
  const T = HANG_TUNING, root = document.documentElement
  const dt = Math.min(0.05, Math.max(0.001, deltaMs / 1000))
  const sideways = root.dataset.sheet === 'sideways'
  if (sideways && !track?.isConnected) track = document.querySelector('[data-sheet-over]')
  const at = sideways ? (track ? Number(gsap.getProperty(track, 'x')) || 0 : 0) : -window.scrollY
  const view = sideways ? window.innerWidth : window.innerHeight
  // Viewports per second along the page's axis. A jump (an anchor, a change of layout) is not a push.
  const step = Number.isNaN(lastAt) || Math.abs(at - lastAt) > view * 0.5 ? 0 : (at - lastAt) / dt / view
  lastAt = at
  speed += (step - speed) * (1 - Math.exp(-dt / T.smoothing))
  clock += dt
  const still = root.dataset.ink === 'off' || !!reduced?.matches, go = root.dataset.ink === 'on' && root.dataset.preload !== 'run'
  const lag = 1 - Math.exp(-dt / (T.travel / BEND_SEGMENTS))
  for (const s of scrolls.values()) {
    if (still) { if (s.phase !== 'open' || s.push !== 0 || s.felt[BEND_SEGMENTS] !== 0) open(s) }
    else {
      if (s.due && go) release(s)
      if (s.phase !== 'rolled') {
        const w = s.weight, omega = (2 * Math.PI * T.frequency) / Math.sqrt(w), zeta = T.damping / Math.sqrt(w)
        const target = T.max * Math.tanh(((sideways ? T.gain : T.gainPhone) * speed) / w / T.max) * Math.min(1, s.u)
        for (let left = dt; left > 1e-6; left -= 1 / 120) {
          const h = Math.min(left, 1 / 120)
          s.spin += (-omega * omega * (s.push - target) - 2 * zeta * omega * s.spin) * h
          s.push += s.spin * h
        }
        // The push reaches each knot a little after the one above it.
        s.felt[0] = s.push
        for (let k = 1; k <= BEND_SEGMENTS; k++) s.felt[k] += (s.felt[k - 1] - s.felt[k]) * lag
        s.wave = (s.wave + T.flutterRate * dt) % 1
        let rest = Math.abs(s.push) < 2e-3 && Math.abs(s.spin) < 1e-2 && Math.abs(target) < 2e-3
        for (let k = 1; k <= BEND_SEGMENTS && rest; k++) rest = Math.abs(s.felt[k]) < 2e-3
        if (rest) flat(s)
      }
    }
    write(s)
  }
}

const start = (): void => {
  if (observer) return
  const T = HANG_TUNING
  lastAt = Number.NaN; speed = 0
  observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const s = scrolls.get(entry.target as HTMLElement)
      if (!entry.isIntersecting || !s || s.phase !== 'rolled') continue
      s.due = true
      observer?.unobserve(entry.target)
    }
  }, { rootMargin: `0px ${((T.near - 1) * 100).toFixed(1)}% ${((T.nearPhone - 1) * 100).toFixed(1)}% 0px` })
  reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  // Ahead of Lenis and the ink stage on the ticker, so the rods and the stage draw a frame from the same values.
  gsap.ticker.add(tick, false, true)
}

const stop = (): void => {
  gsap.ticker.remove(tick)
  observer?.disconnect(); observer = null
  reduced = null; track = null
}

/** Hangs a scroll: rolled under its rod with its painting held blank until it comes close, then the pin lets go, it unrolls, inks in and bends with the scroll like cloth. Returns the cleanup. */
export function hangScroll(el: HTMLElement, weight = 1): () => void {
  // Reduced motion: the scroll hangs open and flat and inks in as every other plate does.
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { el.dataset.hang = 'open'; return () => {} }
  const s: Scroll = { el, weight, phase: 'rolled', due: false, u: 0, ink: 0, push: 0, spin: 0, felt: new Float64Array(BEND_SEGMENTS + 1), wave: (weight * 7.31 + clock) % 1, timeline: null, written: '' }
  scrolls.set(el, s)
  start()
  // The painting waits for the unroll: its reveal is driven from here, not by the scroll position.
  const plate = el.querySelector<HTMLElement>('[data-ink-plate]')
  if (plate) plate.dataset.inkReveal = 'manual'
  if (el.dataset.hang === 'open') { s.u = 1; s.ink = 1; s.phase = 'open' }
  else { el.dataset.hang = 'rolled'; observer?.observe(el) }
  write(s)
  return () => {
    s.timeline?.kill()
    observer?.unobserve(el)
    scrolls.delete(el)
    if (!scrolls.size) stop()
  }
}
