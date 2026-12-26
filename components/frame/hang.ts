import gsap from 'gsap'
import { BEND_SEGMENTS, bendAt, bendKnots } from '@/lib/ink/bend'
import { isStill, onMotion } from '@/lib/motion'

/** How a hanging scroll lets go, falls open, inks in and bends like cloth: seconds (the fall for a 600 px scroll), shares of its height, degrees. */
export const HANG_TUNING = {
  // It lets go when its leading edge crosses this share of the viewport: sideways on the desktop sheet, down the page on phones.
  near: 0.94,
  nearPhone: 0.9,
  // Its painting must be decoded first, but it waits no longer than this once it came near (seconds).
  wait: 1.5,
  // The pin pops, the scroll falls open under its own weight (a longer one falls longer), runs a little past its length and settles.
  pin: 0.16,
  fall: 0.8,
  overshoot: 0.028,
  bounce: 0.13,
  settle: 0.55,
  // The ink starts at this share of the fall, from this progress (the reveal's first share shows no ink), quick then drying. A painting that comes later inks in when it is there.
  inkAt: 0.35,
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
  // Only the scrolls on screen or this share of the viewport from it are bent. Every write restyles all of a frame, so the others hang flat and are left alone.
  close: 0.25,
}

type Scroll = {
  el: HTMLElement; weight: number; plate: string; phase: 'rolled' | 'falling' | 'open'; due: boolean; since: number; inkAt: number
  u: number; ink: number; push: number; spin: number; felt: Float64Array; wave: number; timeline: gsap.core.Timeline | null; inking: gsap.core.Tween | null; written: string
  close: boolean; quiet: boolean
}

const RAD = Math.PI / 180
const scrolls = new Map<HTMLElement, Scroll>()
let observer: IntersectionObserver | null = null
let motionless = false, unwatch: (() => void) | null = null
let lastAt = Number.NaN, speed = 0, clock = 0
const angles = new Float64Array(BEND_SEGMENTS), shades = new Float64Array(BEND_SEGMENTS + 1), knots = new Float32Array(4 * (BEND_SEGMENTS + 1)), end = { x: 0, y: 0, angle: 0 }

// The paper's shape from the push felt down its length and the wave; then what the DOM rods and the ink stage share, written only when it changes. Out of sight it hangs flat.
const write = (s: Scroll): void => {
  const T = HANG_TUNING, u = Math.max(0, s.u), roll = Math.sqrt(Math.max(0, 1 - Math.min(1, u))), stretch = Math.max(1, u), bent = s.close ? 1 : 0
  const wind = Math.min(1, Math.abs(s.push) / (0.6 * T.max)) * Math.min(1, u) * bent
  for (let k = 1; k <= BEND_SEGMENTS; k++) {
    const d = k / BEND_SEGMENTS, phase = 2 * Math.PI * (s.wave - d / T.flutterLength)
    angles[k - 1] = (Math.pow(d, T.curl) * s.felt[k] * bent + T.flutter * wind * Math.pow(d, 1.2) * Math.sin(phase)) * RAD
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
  s.inking?.kill(); s.inking = null
  s.due = false; s.inkAt = Infinity; s.u = 1; s.ink = 1; s.quiet = false; flat(s); s.phase = 'open'; s.el.dataset.hang = 'open'
}

const release = (s: Scroll): void => {
  const T = HANG_TUNING
  s.due = false; s.phase = 'falling'; s.el.dataset.hang = 'falling'
  const long = Math.sqrt(Math.max(0.4, s.el.offsetHeight / 600))
  s.inkAt = clock + T.pin + T.fall * long * T.inkAt
  s.timeline = gsap.timeline({ onComplete: () => { s.phase = 'open'; s.el.dataset.hang = 'open'; s.timeline = null } })
    .to(s, { u: 1, duration: T.fall * long, ease: 'power2.in' }, T.pin)
    .addLabel('open')
    .to(s, { u: 1 + T.overshoot, duration: T.bounce, ease: 'power2.out' }, 'open')
    .to(s, { u: 1, duration: T.settle, ease: 'sine.inOut' })
}

const soak = (s: Scroll): void => {
  const T = HANG_TUNING
  s.inkAt = Infinity
  s.inking = gsap.fromTo(s, { ink: T.inkFrom }, { ink: 1, duration: T.ink, ease: T.inkEase, onComplete: () => { s.inking = null } })
}

// The paintings the stage has decoded, asked only while a scroll waits for one.
const decoded = (): Set<string> => new Set(window.__ink?.plates.filter((plate) => plate.ready).map((plate) => plate.id))

// Every frame: let go of the scrolls that came close, push the others with the scroll's velocity and let the push run down the paper, write what changed.
const tick = (_time: number, deltaMs: number): void => {
  const T = HANG_TUNING, root = document.documentElement
  const dt = Math.min(0.05, Math.max(0.001, deltaMs / 1000))
  const sideways = root.dataset.sheet === 'sideways'
  const at = -window.scrollY
  const view = sideways ? window.innerWidth : window.innerHeight
  // Viewports per second along the page's axis. A jump (an anchor, a change of layout) is not a push.
  const step = Number.isNaN(lastAt) || Math.abs(at - lastAt) > view * 0.5 ? 0 : (at - lastAt) / dt / view
  lastAt = at
  speed += (step - speed) * (1 - Math.exp(-dt / T.smoothing))
  clock += dt
  const still = root.dataset.ink === 'off' || motionless, go = root.dataset.ink === 'on' && root.dataset.preload !== 'run'
  const lag = 1 - Math.exp(-dt / (T.travel / BEND_SEGMENTS))
  let ready: Set<string> | null = null
  // Which scrolls are close, read before anything is written. One that a jump brought straight into view starts flat and joins the spring from there.
  for (const s of scrolls.values()) {
    const box = s.el.getBoundingClientRect(), from = sideways ? box.left : box.top, to = sideways ? box.right : box.bottom
    const close = to > from && from < view * (1 + T.close) && to > -view * T.close
    if (close === s.close) continue
    s.close = close; s.quiet = false
    if (close && from < view && to > 0) flat(s)
  }
  for (const s of scrolls.values()) {
    let rest = true
    if (still) { if (s.phase !== 'open' || s.push !== 0 || s.felt[BEND_SEGMENTS] !== 0) open(s) }
    else {
      if (s.due && go) {
        ready ??= decoded()
        if (ready.has(s.plate) || performance.now() - s.since > T.wait * 1000) release(s)
      }
      if (clock >= s.inkAt) {
        ready ??= decoded()
        if (ready.has(s.plate)) soak(s)
      }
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
        // At rest below a fifth of a pixel at the bottom of a long scroll.
        rest = Math.abs(s.push) < 0.02 && Math.abs(s.spin) < 0.08 && Math.abs(target) < 0.02
        for (let k = 1; k <= BEND_SEGMENTS && rest; k++) rest = Math.abs(s.felt[k]) < 0.02
        if (rest) flat(s)
      }
    }
    // A scroll at rest, or out of sight, with nothing running is written once and then left alone.
    const quiet = (rest || !s.close) && !s.timeline && !s.inking
    if (!quiet || !s.quiet) write(s)
    s.quiet = quiet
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
      s.due = true; s.since = performance.now()
      observer?.unobserve(entry.target)
    }
  }, { rootMargin: `0px ${((T.near - 1) * 100).toFixed(1)}% ${((T.nearPhone - 1) * 100).toFixed(1)}% 0px` })
  motionless = isStill()
  unwatch = onMotion((still) => { motionless = still })
  // Ahead of Lenis and the ink stage on the ticker, so the rods and the stage draw a frame from the same values.
  gsap.ticker.add(tick, false, true)
}

const stop = (): void => {
  gsap.ticker.remove(tick)
  observer?.disconnect(); observer = null
  unwatch?.(); unwatch = null
}

/** Hangs a scroll: rolled under its rod with its painting held blank until it comes close and the painting is there, then the pin lets go, it unrolls, inks in as it falls and bends with the scroll like cloth. Returns the cleanup. */
export function hangScroll(el: HTMLElement, weight = 1): () => void {
  const plate = el.querySelector<HTMLElement>('[data-ink-plate]')
  const s: Scroll = { el, weight, plate: plate?.dataset.inkPlate ?? '', phase: 'rolled', due: false, since: 0, inkAt: Infinity, u: 0, ink: 0, push: 0, spin: 0, felt: new Float64Array(BEND_SEGMENTS + 1), wave: (weight * 7.31 + clock) % 1, timeline: null, inking: null, written: '', close: false, quiet: false }
  scrolls.set(el, s)
  start()
  // The painting waits for the unroll: its reveal is driven from here, not by the scroll position.
  if (plate) plate.dataset.inkReveal = 'manual'
  // When nothing may move it hangs open and flat from the first frame.
  if (el.dataset.hang === 'open' || motionless) open(s)
  else { el.dataset.hang = 'rolled'; observer?.observe(el) }
  write(s)
  return () => {
    s.timeline?.kill()
    s.inking?.kill()
    observer?.unobserve(el)
    scrolls.delete(el)
    if (!scrolls.size) stop()
  }
}
