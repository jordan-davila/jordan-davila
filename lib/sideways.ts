/** The window that gets the sideways sheet and the 1440 canvas. `base.css` and `system.css` hold the same query. */
export const SIDEWAYS_QUERY = '(min-width: 64rem) and (min-height: 36rem)'

/** True when the visitor asked for less motion. */
export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
