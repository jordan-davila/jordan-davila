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

/** Stops or resumes page scrolling, for the menu. */
export function lockScroll(locked: boolean): void {
  if (locked) lenis?.stop()
  else lenis?.start()
  document.documentElement.style.overflow = locked ? 'hidden' : ''
}
