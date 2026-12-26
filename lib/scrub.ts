import { onScrolled, SCROLL_TUNING } from './scroll'

/** A stretch of the page's scroll: where it starts and ends in page pixels, and how far along it the page is (0..1). */
export type Scrub = { readonly start: number; readonly end: number; readonly progress: number; refresh(): void; stop(): void }

/** Ties the scroll over `root` to a movement. `measure` returns the length of the run in pixels and is asked again whenever a box in `watch` or the window changes size. `move` gets the distance travelled in pixels and the progress, in the same frame as the scroll. This is the part of ScrollTrigger the sheet used, without its page-wide measuring on load. */
export function createScrub(root: HTMLElement, options: { watch: Element[]; measure(): number; move(distance: number, progress: number): void; settled?(): void }): Scrub {
  let start = 0, length = 0, at = 0, progress = 0, timer = 0, drawn = NaN, last = 0

  const step = (y: number, now: number): void => {
    const wanted = Math.min(length, Math.max(0, y - start)), seconds = SCROLL_TUNING.smoothing
    // Smoothing is off unless the tweak bar asks for it: the page then trails the scroll by about that many seconds.
    at = seconds > 0 && !Number.isNaN(drawn) ? at + (wanted - at) * (1 - Math.exp(-Math.min(0.1, (now - last) / 1000) * 3 / seconds)) : wanted
    if (Math.abs(at - wanted) < 0.05) at = wanted
    last = now
    if (at === drawn) return
    drawn = at
    progress = length ? at / length : 0
    options.move(at, progress)
  }
  const refresh = (): void => {
    length = Math.max(0, options.measure())
    start = root.getBoundingClientRect().top + window.scrollY
    drawn = NaN
    step(window.scrollY, performance.now())
    options.settled?.()
  }
  const later = (): void => { window.clearTimeout(timer); timer = window.setTimeout(refresh, 120) }

  refresh()
  let first = true
  // The observer reports once when it starts; the boxes have just been measured.
  const sizes = new ResizeObserver(() => { if (first) first = false; else later() })
  for (const el of options.watch) sizes.observe(el)
  window.addEventListener('resize', later)
  const off = onScrolled(step)

  return {
    get start() { return start }, get end() { return start + length }, get progress() { return progress },
    refresh,
    stop() { off(); sizes.disconnect(); window.removeEventListener('resize', later); window.clearTimeout(timer) },
  }
}
