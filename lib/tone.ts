/** Uses night type only when the whole watched box is inside confirmed ink with a front margin. */
export function updateTones(): void {
  const watchers = document.querySelectorAll<HTMLElement>('[data-tone-watch]')
  if (!watchers.length) return
  const nights = [...document.querySelectorAll<HTMLElement>('[data-koi-night]')].map((el) => el.getBoundingClientRect())
  for (const el of watchers) {
    const box = el.getBoundingClientRect()
    const sideways = document.documentElement.dataset.sheet === 'sideways'
    const margin = window.innerWidth * 0.06
    const night = nights.some((n) => box.left >= n.left && box.right + (sideways ? margin : 0) <= n.right && box.top >= n.top && box.bottom + (sideways ? 0 : margin) <= n.bottom)
    if (night !== (el.dataset.tone === 'night')) {
      if (night) el.dataset.tone = 'night'
      else delete el.dataset.tone
    }
  }
}
