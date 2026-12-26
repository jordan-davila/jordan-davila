import { isStill } from './motion'

/** The window that gets the sideways sheet and the 1440 canvas. `base.css` and `system.css` hold the same query. */
export const SIDEWAYS_QUERY = '(min-width: 64rem) and (min-height: 36rem)'

/** True when the visitor asked for less motion, in the system's settings or with the page's own button. */
export function prefersReducedMotion(): boolean {
  return isStill()
}
