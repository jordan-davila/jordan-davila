const KEY = 'nijimi:motion'
const CHANGE = 'nijimi:motion'
const REDUCED = '(prefers-reduced-motion: reduce)'

/** True when nothing should move: the system asks for less motion, or the visitor paused it. */
export function isStill(): boolean {
  return typeof window !== 'undefined' && (document.documentElement.dataset.motion === 'still' || window.matchMedia(REDUCED).matches)
}

/** Pauses or plays motion and keeps the choice for the next visit. */
export function setStill(on: boolean): void {
  if (on) document.documentElement.dataset.motion = 'still'
  else delete document.documentElement.dataset.motion
  try {
    if (on) window.localStorage.setItem(KEY, 'still')
    else window.localStorage.removeItem(KEY)
  } catch {
    // Storage can be blocked: the choice then lasts for this page only.
  }
  window.dispatchEvent(new Event(CHANGE))
}

/** Calls `fn` whenever motion is paused or played, by the visitor or by the system setting. Returns the way to stop listening. */
export function onMotion(fn: (still: boolean) => void): () => void {
  const query = window.matchMedia(REDUCED)
  const run = () => fn(isStill())
  window.addEventListener(CHANGE, run)
  query.addEventListener('change', run)
  return () => {
    window.removeEventListener(CHANGE, run)
    query.removeEventListener('change', run)
  }
}
