'use client'

import gsap from 'gsap'
import { useEffect, useRef } from 'react'
import { NIGHT_TUNING } from '@/lib/ink/night'
import { PLATES, plateUrl } from '@/lib/ink/manifest'
import { INK_TUNING } from '@/lib/ink/tuning'

const GROUND = INK_TUNING.kinds.ground
const ARRIVAL_BOUND = 0.15 // Measured arrival-map maximum above x: 0.12582, rounded up for filtering and crop.
const MAP_PAD = 3 // Half width in texels of the blur the shader puts on the arrival map (about 2.2 mip levels).

const TYPE = '.night__heading, .night__heading .label, .night__line, .work-item__name, .work-item__years, .work-item__label, .work-item__what, .frame, [data-koi-avoid]'

type ArrivalMap = { data: Uint8ClampedArray; w: number; h: number }
// For one box: the highest arrival value of each map column under it, and where those columns sit in the box.
type Profile = { key: string; cols: Float32Array; first: number; scale: number; offset: number } | null

/** The arrival profile of the night ground under a box given in the ground's own pixels: one value per map column, or null outside the plate. */
function profileUnder(map: ArrivalMap, ground: HTMLElement, box: [number, number, number, number], key: string): Profile {
  const bw = ground.offsetWidth, bh = ground.offsetHeight
  const entry = PLATES['ground-night']
  if (!entry || bw < 1 || bh < 1) return null
  const aspect = entry.w / entry.h, wide = bw / bh > aspect, cover = ground.dataset.inkFit === 'cover'
  const iw = cover === wide ? bw : bh * aspect, ih = cover === wide ? bw / aspect : bh
  const [fx, fy] = (ground.dataset.inkFocus ?? '0.5 0.5').split(/[\s,]+/).map(Number)
  const ix = (bw - iw) * (Number.isFinite(fx) ? fx : 0.5), iy = (bh - ih) * (Number.isFinite(fy) ? fy : 0.5)
  const u0 = (box[0] - ix) / iw, u1 = (box[2] - ix) / iw, v0 = (box[1] - iy) / ih, v1 = (box[3] - iy) / ih
  if (u1 <= 0 || u0 >= 1 || v1 <= 0 || v0 >= 1) return null
  const x0 = Math.max(0, Math.floor(u0 * map.w)), x1 = Math.min(map.w - 1, Math.ceil(u1 * map.w))
  const y0 = Math.max(0, Math.floor(v0 * map.h)), y1 = Math.min(map.h - 1, Math.ceil(v1 * map.h))
  // The mean arrival of each column across the box's rows, then blurred along the row as the shader blurs the map.
  const raw = new Float32Array(x1 - x0 + 1)
  for (let x = x0; x <= x1; x++) {
    let sum = 0
    for (let y = y0, o = (y * map.w + x) * 4; y <= y1; y++, o += map.w * 4) sum += map.data[o]
    raw[x - x0] = sum / (y1 - y0 + 1) / 255
  }
  const cols = new Float32Array(raw.length)
  for (let i = 0; i < raw.length; i++) {
    let sum = 0, n = 0
    for (let j = Math.max(0, i - MAP_PAD); j <= Math.min(raw.length - 1, i + MAP_PAD); j++) { sum += raw[j]; n++ }
    cols[i] = sum / n
  }
  // Box-local x of column i is first + i * scale - offset.
  return { key, cols, first: ix + (x0 / map.w) * iw, scale: iw / map.w, offset: box[0] }
}

/** Turns night text white where the flood has inked under it: whole boxes, or split along the ink front while it crosses them. */
export function NightFront({ inset }: { inset: number }) {
  const tone = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const box = tone.current
    const art = box?.parentElement
    const panel = document.querySelector<HTMLElement>('#galaxy .night')
    if (!box || !art || !panel) return
    let map: ArrivalMap | null = null
    let alive = true
    const cache = new WeakMap<HTMLElement, Profile>()
    const url = plateUrl(PLATES['ground-night']?.arrival)
    if (url) {
      void fetch(url)
        .then((r) => r.blob())
        .then((blob) => createImageBitmap(blob))
        .then((bitmap) => {
          const canvas = document.createElement('canvas')
          canvas.width = bitmap.width
          canvas.height = bitmap.height
          const ctx = canvas.getContext('2d', { willReadFrequently: true })
          if (!ctx || !alive) return
          ctx.drawImage(bitmap, 0, 0)
          map = { data: ctx.getImageData(0, 0, bitmap.width, bitmap.height).data, w: bitmap.width, h: bitmap.height }
        })
        .catch(() => { map = null })
    }
    const tick = () => {
      const ground = [...art.querySelectorAll<HTMLElement>('.night-art__ground')].find((el) => el.offsetWidth > 0)
      if (!ground) return
      const rect = ground.getBoundingClientRect()
      const sideways = document.documentElement.dataset.sheet === 'sideways'
      const turned = Math.abs(Number(ground.dataset.inkRotate ?? 0)) % 180 !== 0
      const start = sideways ? rect.left : rect.top
      const length = sideways ? rect.width : rect.height
      const fallback = document.documentElement.dataset.ink === 'off'
      const plate = window.__ink?.plates.find((entry) => entry.id === 'ground-night' && entry.box[2] > 1 && entry.box[3] > 1)
      const complete = fallback || (plate?.ready && ground.dataset.inkState === 'inked')
      const progress = plate?.ready ? plate.progress : 0
      const LEAD = GROUND.ragged * 0.5 + GROUND.soft, TAIL = GROUND.ragged * 0.5 + GROUND.dry
      const NOISE_BOUND = 0.5 * (GROUND.blot + 1.7 * GROUND.fibre + GROUND.tooth) * GROUND.ragged
      const dryShare = Math.max(0, progress * (1 + LEAD + TAIL) - LEAD - NOISE_BOUND - GROUND.dry - ARRIVAL_BOUND)
      const front = start + (complete ? length : dryShare * length)
      const edge = (inset + NIGHT_TUNING.inset - 170) * length / 1792
      const clear = sideways ? innerWidth * NIGHT_TUNING.clearance : innerHeight * NIGHT_TUNING.clearance
      // On the unturned ground the test follows the shader: a map column is half inked (the ink edge) once its arrival value
      // is below this, so text is split there; `noise` and `clearance` move the split later, toward the dry ink.
      const exact = !!map && !turned && !!plate?.ready && !fallback
      const inked = progress * (1 + LEAD + TAIL) - LEAD - NIGHT_TUNING.noise * NOISE_BOUND - clear / Math.max(1, length)
      panel.dataset.tone = 'paper'
      for (const el of panel.querySelectorAll<HTMLElement>(TYPE)) {
        const at = el.getBoundingClientRect()
        const near = sideways ? at.left : at.top
        const far = sideways ? at.right : at.bottom
        const solid = near >= start + edge && far <= start + length - edge
        let tone: 'paper' | 'night' | 'mix' = solid && front >= far + clear ? 'night' : 'paper'
        let split = 0
        if (exact && map && solid && !complete) {
          const local: [number, number, number, number] = [at.left - rect.left, at.top - rect.top, at.right - rect.left, at.bottom - rect.top]
          const key = `${local.map((n) => Math.round(n)).join(',')}|${Math.round(rect.width)}x${Math.round(rect.height)}`
          let profile = cache.get(el)
          if (profile === undefined || (profile && profile.key !== key)) { profile = profileUnder(map, ground, local, key); cache.set(el, profile) }
          if (!profile) tone = 'paper'
          else {
            // The first column, from the left, that the flood has not yet inked.
            let i = 0
            while (i < profile.cols.length && profile.cols[i] <= inked) i++
            split = profile.first + i * profile.scale - profile.offset
            const width = local[2] - local[0]
            tone = i >= profile.cols.length || split >= width ? 'night' : split <= 0 ? 'paper' : 'mix'
            // Frames have rods and shadows, not glyphs: they turn as a whole.
            if (tone === 'mix' && el.classList.contains('frame')) tone = 'paper'
          }
        } else if (complete && solid) tone = 'night'
        if (el.dataset.tone !== tone) el.dataset.tone = tone
        if (tone === 'mix') el.style.setProperty('--night-x', `${split.toFixed(1)}px`)
        else el.style.removeProperty('--night-x')
      }
      const size = `${Math.max(0, Math.min(front - start, length - edge) - edge)}px`
      box.style.width = sideways ? size : ''
      box.style.height = sideways ? '' : size
    }
    tick()
    gsap.ticker.add(tick)
    return () => { alive = false; gsap.ticker.remove(tick) }
  }, [inset])

  return <div ref={tone} className="night-art__tone" data-koi-night="" />
}
