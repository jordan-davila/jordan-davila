/** Uses night type only when the whole watched box is inside confirmed ink with a front margin. */
export function updateTones(): void {
  const watchers = document.querySelectorAll<HTMLElement>('[data-tone-watch]')
  if (!watchers.length) return
  const nights = Array.from(document.querySelectorAll<HTMLElement>('[data-koi-night]'), (el) => el.getBoundingClientRect())
  const changed: [HTMLElement, boolean][] = []
  const sideways = document.documentElement.dataset.sheet === 'sideways', margin = window.innerWidth * 0.06
  for (const el of watchers) {
    let night = false
    if (nights.length) {
      const box = el.getBoundingClientRect()
      night = nights.some((n) => box.left >= n.left && box.right + (sideways ? margin : 0) <= n.right && box.top >= n.top && box.bottom + (sideways ? 0 : margin) <= n.bottom)
    }
    if (night !== (el.dataset.tone === 'night')) changed.push([el, night])
  }
  for (const [el, night] of changed) {
    if (night) el.dataset.tone = 'night'
    else delete el.dataset.tone
  }
}
