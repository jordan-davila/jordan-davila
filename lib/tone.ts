/** Marks each `[data-tone-watch]` element with `data-tone="night"` while its centre is over a `[data-koi-night]` box. */
export function updateTones(): void {
  const watchers = document.querySelectorAll<HTMLElement>('[data-tone-watch]')
  if (!watchers.length) return
  const nights = [...document.querySelectorAll<HTMLElement>('[data-koi-night]')].map((el) => el.getBoundingClientRect())
  for (const el of watchers) {
    const box = el.getBoundingClientRect()
    const x = box.left + box.width / 2
    const y = box.top + box.height / 2
    const night = nights.some((n) => x >= n.left && x <= n.right && y >= n.top && y <= n.bottom)
    if (night !== (el.dataset.tone === 'night')) {
      if (night) el.dataset.tone = 'night'
      else delete el.dataset.tone
    }
  }
}
