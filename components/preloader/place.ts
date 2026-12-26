const TEXT = 'h1, h2, h3, h4, p, li, dt, dd, a, button, label, summary, figcaption, .label, [data-koi-avoid]'
// Clear paper kept between the character and any text, the seal's distance, the narrowest character, and the most of the window's height it takes.
const PAD = 24, GAP = 4, MIN = 36, TALLEST = 0.56

/** Where the opening writes the page's character, in viewport pixels: its corner and width, and the width of the seal at its foot. */
export type Place = { x: number; y: number; w: number; seal: number; gap: number }

/** The widest a character `tall` times as high as it is wide is ever written in this window. `boot.ts` has the same sum, to ask for the right file. */
export const widest = (tall: number): number => Math.min(Math.min(window.innerWidth, window.innerHeight) * (window.innerWidth < window.innerHeight ? 0.56 : 0.48), 460, window.innerHeight * TALLEST / tall)

/** Finds empty paper on the first screen for a character `tall` times as high as it is wide: under the header and above the headline, in the middle unless that leaves it small, never over text. Null when there is no room. */
export function findPlace(tall: number): Place | null {
  const W = window.innerWidth, H = window.innerHeight
  const texts: DOMRect[] = []
  for (const el of document.querySelectorAll<HTMLElement>(`#main :is(${TEXT}), .site-footer, .book-dock`)) {
    const r = el.getBoundingClientRect()
    if (r.width > 2 && r.height > 2 && r.bottom > 0 && r.top < H && r.right > 0 && r.left < W) texts.push(r)
  }
  const links = [...document.querySelectorAll<HTMLElement>('[data-site-header] :is(a, button, [data-ink-plate])')].map((el) => el.getBoundingClientRect()).filter((r) => r.width > 2 && r.bottom > 0 && r.top < H)
  // The first link is the name: nothing is written on its line. The menu's captions reach lower and only close their own columns.
  const top = (links[0]?.bottom ?? 0) + PAD * 0.5
  const most = widest(tall)
  const at = (x: number, w: number): Place | null => {
    // The seal hangs a little under the character's foot, inside the clear paper kept around it.
    const h = w * tall, seal = Math.min(68, Math.max(42, w * 0.24)), foot = seal + GAP
    if (x - foot < 12 || x + w > W - 12) return null
    const blocks = [...texts, ...links].filter((r) => r.right > x - foot - PAD * 0.5 && r.left < x + w + PAD).sort((a, b) => a.top - b.top)
    let from = top
    for (const r of [...blocks, { top: H * 0.94, bottom: H }]) {
      if (r.top - from >= h + PAD * 2) return { x, y: from + (r.top - from - h) / 2, w, seal, gap: GAP }
      from = Math.max(from, r.bottom)
    }
    return null
  }
  // In the middle first, down to half its full size, then to the sides.
  for (const steps of [1, 25]) for (let w = most; w >= most * 0.5 && w >= MIN; w *= 0.94) for (let k = 0; k < steps; k++) {
    const place = at((W - w) / 2 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * W * 0.03, w)
    if (place) return place
  }
  return null
}
