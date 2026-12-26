import { PLATES, plateUrl } from '@/lib/ink/manifest'
import { sizedUrl } from '@/lib/ink/sizes'
import { INK_TUNING } from '@/lib/ink/tuning'

const G = INK_TUNING.kinds.ground
const LEAD = G.ragged * 0.5 + G.soft, TAIL = G.ragged * 0.5 + G.dry
// Ink above this density needs paper-white type on it, ink below it black type: each then reads at 4.5:1 or better.
const DARK = 0.56
// Columns of one sample, and where a line of small capitals is sampled from its middle, in pixels.
const STEP = 3, ROWS = [-3.5, 0, 3.5]

/** One channel of a plate file, 0 to 1. */
export type Grid = { data: Float32Array; w: number; h: number }
/** The night ground's density and arrival map. */
export type NightField = { ink: Grid; arrival: Grid }

const smooth = (a: number, b: number, x: number): number => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const fract = (x: number): number => x - Math.floor(x)
// The paper noise of the ink stage (hash and vnoise in lib/koi/shaders.ts), so the edge is where the canvas draws it.
const hash = (x: number, y: number): number => { let a = fract(x * 0.1031), b = fract(y * 0.103); const d = a * (b + 33.33) + b * (a + 33.33); a += d; b += d; return fract((a + b) * a) }
const vnoise = (x: number, y: number): number => {
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, fu = u * u * (3 - 2 * u), fv = v * v * (3 - 2 * v)
  const top = hash(i, j) + (hash(i + 1, j) - hash(i, j)) * fu, low = hash(i, j + 1) + (hash(i + 1, j + 1) - hash(i, j + 1)) * fu
  return top + (low - top) * fv
}
const sample = (g: Grid, u: number, v: number): number => {
  const x = Math.min(g.w - 1.001, Math.max(0, u * g.w - 0.5)), y = Math.min(g.h - 1.001, Math.max(0, v * g.h - 0.5)), i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, o = j * g.w + i
  return (g.data[o] * (1 - fx) + g.data[o + 1] * fx) * (1 - fy) + (g.data[o + g.w] * (1 - fx) + g.data[o + g.w + 1] * fx) * fy
}
const grid = async (url: string, w: number, h: number, channel: 0 | 3): Promise<Grid> => {
  const bitmap = await createImageBitmap(await (await fetch(url)).blob())
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) throw new Error('no 2d canvas')
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(bitmap, 0, 0, w, h)
  bitmap.close()
  const px = ctx.getImageData(0, 0, w, h).data, data = new Float32Array(w * h)
  for (let i = 0; i < data.length; i++) data[i] = px[i * 4 + channel] / 255
  return { data, w, h }
}

/** The night ground's ink and arrival map from its smaller copies, small enough to read every frame. */
export async function loadNightField(): Promise<NightField | null> {
  const entry = PLATES['ground-night'], ink = plateUrl(entry?.ink), arrival = plateUrl(entry?.arrival)
  if (!ink || !arrival) return null
  const [a, b] = await Promise.all([grid(sizedUrl(ink, 768), 512, 256, 3), grid(sizedUrl(arrival, 384), 384, 192, 0)])
  return { ink: a, arrival: b }
}

/** How dark the flood is under a point of the window, as the stage draws it at this progress: 0 is paper, 1 is full ink. */
function darkness(field: NightField, ground: HTMLElement, rect: DOMRect, space: DOMRect, progress: number) {
  const entry = PLATES['ground-night'], aspect = entry.w / entry.h
  const quarter = (((Math.round(Number(ground.dataset.inkRotate ?? 0) / 90) % 4) + 4) % 4), swap = quarter % 2 === 1
  const c = [1, 0, -1, 0][quarter], s = [0, 1, 0, -1][quarter]
  const bw = swap ? rect.height : rect.width, bh = swap ? rect.width : rect.height
  const cover = ground.dataset.inkFit === 'cover', wide = bw / bh > aspect
  const iw = cover === wide ? bw : bh * aspect, ih = cover === wide ? bw / aspect : bh
  const [fx, fy] = (ground.dataset.inkFocus ?? '0.5 0.5').split(/[\s,]+/).map(Number)
  const ix = (bw - iw) * (Number.isFinite(fx) ? fx : 0.5), iy = (bh - ih) * (Number.isFinite(fy) ? fy : 0.5)
  const reach = progress * (1 + LEAD + TAIL) - LEAD
  return (x: number, y: number): number => {
    const dx = x - rect.left - rect.width / 2, dy = y - rect.top - rect.height / 2
    const u = (c * dx + s * dy + bw / 2 - ix) / iw, v = (-s * dx + c * dy + bh / 2 - iy) / ih
    if (u <= 0 || u >= 1 || v <= 0 || v >= 1) return 0
    const density = sample(field.ink, u, v)
    if (progress >= 1 || density < 0.02) return density
    const qx = x - space.left, qy = y - space.top
    const blot = vnoise(qx * 0.011, qy * 0.011) * 0.42 + vnoise(qx * 0.027 + 5.1, qy * 0.027 + 5.1) * 0.28 + vnoise(qx * 0.071 + 9.7, qy * 0.071 + 9.7) * 0.18 + vnoise(qx * 0.19 + 3.3, qy * 0.19 + 3.3) * 0.12
    return density * smooth(-G.soft, G.soft, reach - sample(field.arrival, u, v) - (blot - 0.5) * G.blot * G.ragged)
  }
}

type Tone = 'night' | 'mix' | null
type Darkness = ReturnType<typeof darkness>

// One line of type, column by column: a tone when it is all one, else the gradient that turns it at the ink's edges.
const across = (at: Darkness, left: number, middle: number, width: number, rows: number[]): { tone: Tone; ink: string } => {
  const count = Math.max(1, Math.ceil(width / STEP))
  const dark = Array.from({ length: count }, (_, i) => rows.reduce((sum, dy) => sum + at(left + (i + 0.5) * STEP, middle + dy), 0) / rows.length > DARK)
  const colour = (on: boolean): string => (on ? 'var(--color-night-paper)' : 'var(--color-ink)')
  if (!dark.includes(!dark[0])) return { tone: dark[0] ? 'night' : null, ink: `linear-gradient(${colour(dark[0])}, ${colour(dark[0])})` }
  const stops: string[] = []
  for (let i = 0; i < count; i++) {
    if (i && dark[i] === dark[i - 1]) continue
    const x = i * STEP
    if (i) stops.push(`${colour(dark[i - 1])} ${x - 0.75}px`)
    stops.push(`${colour(dark[i])} ${i ? x + 0.75 : 0}px`)
  }
  return { tone: 'mix', ink: `linear-gradient(90deg, ${stops.join(', ')})` }
}
const say = (el: HTMLElement, tone: Tone): void => { if ((el.dataset.over ?? null) !== tone) { if (tone) el.dataset.over = tone; else delete el.dataset.over } }

/** Sets every word and line of the chrome in paper white where the flood is dark under it and in ink where it is not, column by column. Returns the cleanup and the frame's work. */
export function createChromeTone() {
  const root = document.documentElement
  // The coarse switch (lib/tone.ts) stands down for these while the flood is measured.
  const held = [...document.querySelectorAll<HTMLElement>('[data-tone-watch]')]
  for (const el of held) { el.removeAttribute('data-tone-watch'); el.dataset.toneHeld = '' }
  const words = held.flatMap((el) => [...(el.matches('[data-over-ink]') ? [el] : []), ...el.querySelectorAll<HTMLElement>('[data-over-ink]')])
  const night = (el: HTMLElement, on: boolean): void => { if (on !== (el.dataset.tone === 'night')) { if (on) el.dataset.tone = 'night'; else delete el.dataset.tone } }
  let clean = true

  const clear = (): void => {
    if (clean) return
    clean = true
    for (const el of words) { say(el, null); el.style.removeProperty('--over-ink') }
    for (const el of held) night(el, false)
    delete root.dataset.edge
  }

  const update = (field: NightField, ground: HTMLElement, space: HTMLElement, progress: number): void => {
    const rect = ground.getBoundingClientRect()
    if (progress <= 0 || rect.right < 0 || rect.left > window.innerWidth || rect.bottom < 0 || rect.top > window.innerHeight) { clear(); return }
    clean = false
    const at = darkness(field, ground, rect, space.getBoundingClientRect(), progress)
    const boxes = words.map((el) => el.getBoundingClientRect())
    words.forEach((el, k) => {
      const box = boxes[k]
      if (!box.width || !box.height) return
      const line = across(at, box.left, box.top + box.height / 2, box.width, ROWS)
      if (line.tone === 'mix') el.style.setProperty('--over-ink', line.ink)
      say(el, line.tone)
    })
    for (const el of held) {
      const box = el.getBoundingClientRect()
      night(el, box.width > 0 && at(box.left + box.width / 2, box.top + Math.min(24, box.height / 2)) > DARK)
    }
    // The window's scrollbar at the right edge follows the paper beside it.
    const edge = [0.2, 0.5, 0.8].filter((y) => at(root.clientWidth - 6, window.innerHeight * y) > DARK).length > 1
    if (edge !== (root.dataset.edge === 'night')) { if (edge) root.dataset.edge = 'night'; else delete root.dataset.edge }
  }

  const stop = (): void => {
    clear()
    for (const el of held) { delete el.dataset.toneHeld; el.dataset.toneWatch = '' }
  }
  return { update, clear, stop }
}

/** Sets the panel's own type in paper white where the flood is dark under it and in ink where it is not, line by line, and turns its frames' rods as a whole. */
export function createTextTone(panel: HTMLElement) {
  const blocks = [...panel.querySelectorAll<HTMLElement>('.night__heading .label, .night__line, .work-item__name, .work-item__years, .work-item__label, .work-item__what')]
  const frames = [...panel.querySelectorAll<HTMLElement>('.frame')]
  const tone = (el: HTMLElement, value: string): void => { if (el.dataset.tone !== value) el.dataset.tone = value }

  return (field: NightField, ground: HTMLElement, space: HTMLElement, progress: number): void => {
    const at = darkness(field, ground, ground.getBoundingClientRect(), space.getBoundingClientRect(), progress)
    const view = { w: window.innerWidth, h: window.innerHeight }
    const boxes = [...blocks, ...frames].map((el) => el.getBoundingClientRect())
    const seen = (box: DOMRect): boolean => box.width > 0 && box.right > 0 && box.left < view.w && box.bottom > 0 && box.top < view.h
    const heights = blocks.map((el, k) => (seen(boxes[k]) ? parseFloat(getComputedStyle(el).lineHeight) || boxes[k].height : 0))
    blocks.forEach((el, k) => {
      const box = boxes[k]
      if (!heights[k]) return
      const count = Math.max(1, Math.round(box.height / heights[k])), height = box.height / count
      const lines = Array.from({ length: count }, (_, i) => across(at, box.left, box.top + (i + 0.5) * height, box.width, [-height * 0.22, 0, height * 0.22]))
      if (lines.every((line) => line.tone === lines[0].tone) && lines[0].tone !== 'mix') { tone(el, lines[0].tone ?? 'paper'); return }
      el.style.setProperty('--night-lines', lines.map((line) => line.ink).join(', '))
      el.style.setProperty('--night-size', `100% ${height.toFixed(2)}px`)
      el.style.setProperty('--night-at', lines.map((_, i) => `0 ${(i * height).toFixed(2)}px`).join(', '))
      tone(el, 'mix')
    })
    frames.forEach((el, k) => {
      const box = boxes[blocks.length + k]
      if (!seen(box)) return
      let dark = 0
      for (let i = 0; i < 8; i++) for (const y of [box.top, box.bottom]) if (at(box.left + ((i + 0.5) / 8) * box.width, y) > DARK) dark++
      tone(el, dark > 8 ? 'night' : 'paper')
    })
  }
}
