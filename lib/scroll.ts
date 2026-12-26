import type Lenis from 'lenis'

type Resolver = (target: HTMLElement) => number | null

let lenis: Lenis | null = null
let resolver: Resolver | null = null

/** Registers the page's Lenis instance, or clears it. */
export function setLenis(instance: Lenis | null): void {
  lenis = instance
}

/** The page's Lenis instance, when smoothing is on. */
export function getLenis(): Lenis | null {
  return lenis
}

/** Lets the sideways sheet answer where an element inside its track sits on the scroll axis. */
export function setScrollResolver(next: Resolver | null): void {
  resolver = next
}

/** The scroll position that brings an element into view, through the sheet when it is inside the track. */
export function scrollYOf(target: HTMLElement): number {
  return resolver?.(target) ?? target.getBoundingClientRect().top + window.scrollY
}

/** Scrolls the page to a position, smoothed when Lenis runs. */
export function scrollToY(y: number, immediate = false): void {
  if (lenis) lenis.scrollTo(y, { immediate, duration: 1.1 })
  else window.scrollTo({ top: y, behavior: 'auto' })
}

const followers = new Set<(y: number, now: number) => void>()

/** Calls `fn` on every frame with the scroll position, right after Lenis has moved the page and before the ink stage draws. Returns the way to stop. */
export function onScrolled(fn: (y: number, now: number) => void): () => void {
  followers.add(fn)
  return () => { followers.delete(fn) }
}

/** Runs the followers for this frame. Only the page's own scroll loop calls it. */
export function runFollowers(now: number): void {
  if (!followers.size) return
  const y = window.scrollY
  for (const fn of followers) fn(y, now)
}

/** Stops or resumes page scrolling, for the menu. */
export function lockScroll(locked: boolean): void {
  if (locked) lenis?.stop()
  else lenis?.start()
  document.documentElement.style.overflow = locked ? 'hidden' : ''
}

let clockRaw = -1, clockNow = 0, clockAt = 0
const clockGaps: number[] = []

/** One clock for every display frame, shared by Lenis and the koi stage: the frame's timestamp in ms, its intervals snapped to whole refreshes so motion advances evenly. */
export function frameClock(): number {
  const time = typeof document !== 'undefined' ? document.timeline?.currentTime : null
  const raw = typeof time === 'number' ? time : performance.now()
  if (raw === clockRaw) return clockNow
  const gap = raw - clockRaw
  clockRaw = raw
  if (clockAt === 0 || gap <= 0 || gap > 250) { clockAt = 1; clockNow = raw; return clockNow }
  clockGaps.push(gap)
  if (clockGaps.length > 15) clockGaps.shift()
  const sorted = clockGaps.slice().sort((x, y) => x - y), period = sorted[sorted.length >> 1]
  const frames = Math.max(1, Math.round(gap / period))
  clockNow += frames * period
  // Stay with the real clock: a slow pull, or a reset after a stall.
  const drift = raw - clockNow
  clockNow = Math.abs(drift) > 2 * period ? raw : clockNow + drift * 0.05
  return clockNow
}

/** Live scrolling and sheet parameters, read by the page without depending on the tweak bar. */
export const SCROLL_TUNING = {
  enabled: true, duration: 1.2, easing: 'exponential', wheel: 1, touch: 1, smoothWheel: true,
  parallax: 1, sun: 0.3, far: 0.22, near: -0.1,
  entranceFrom: 0.92, entranceTo: 0.98, entranceLead: 0.3, entranceTail: 0.03,
  smoothing: 0, dotSmoothing: 0, keyboardStep: 0.12, pageStep: 0.85,
}

/** Notify mounted scroll consumers after a tuning change. */
export function refreshScrollTuning(): void {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event('nijimi:scroll-tuning'))
}

/** The original exponential curve, or an explicitly selected alternative. */
export function scrollEase(t: number): number {
  if (SCROLL_TUNING.easing === 'linear') return t
  if (SCROLL_TUNING.easing === 'cubic') return 1 - Math.pow(1 - t, 3)
  if (SCROLL_TUNING.easing === 'sine') return Math.sin(t * Math.PI / 2)
  return Math.min(1, 1.001 - Math.pow(2, -10 * t))
}
