'use client'

import gsap from 'gsap'
import { useEffect, useRef } from 'react'
import { INK_TUNING } from '@/lib/ink/tuning'

const GROUND = INK_TUNING.kinds.ground
const LEAD = GROUND.ragged * 0.5 + GROUND.soft
const TAIL = GROUND.ragged * 0.5 + GROUND.dry
const NOISE_BOUND = 0.5 * (GROUND.blot + 1.7 * GROUND.fibre + GROUND.tooth) * GROUND.ragged
const ARRIVAL_BOUND = 0.15 // Measured arrival-map maximum above x: 0.12582, rounded up for filtering and crop.

const TYPE = '.night__heading, .night__heading .label, .night__line, .work-item__name, .work-item__years, .work-item__label, .work-item__what, .frame, [data-koi-avoid]'

/** Switches whole text boxes behind a conservative dry-front bound from the stage's actual progress. */
export function NightFront({ inset }: { inset: number }) {
  const tone = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const box = tone.current
    const art = box?.parentElement
    const panel = document.querySelector<HTMLElement>('#galaxy .night')
    if (!box || !art || !panel) return
    const tick = () => {
      const ground = [...art.querySelectorAll<HTMLElement>('.night-art__ground')].find((el) => el.offsetWidth > 0)
      if (!ground) return
      const rect = ground.getBoundingClientRect()
      const sideways = document.documentElement.dataset.sheet === 'sideways'
      const start = sideways ? rect.left : rect.top
      const length = sideways ? rect.width : rect.height
      const fallback = document.documentElement.dataset.ink === 'off'
      const plate = window.__ink?.plates.find((entry) => entry.id === 'ground-night' && entry.box[2] > 1 && entry.box[3] > 1)
      const complete = fallback || (plate?.ready && ground.dataset.inkState === 'inked')
      const progress = plate?.ready ? plate.progress : 0
      const dryShare = Math.max(0, progress * (1 + LEAD + TAIL) - LEAD - NOISE_BOUND - GROUND.dry - ARRIVAL_BOUND)
      const front = start + (complete ? length : dryShare * length)
      const edge = inset * length / 1792
      const clear = sideways ? innerWidth * 0.12 : innerHeight * 0.12
      panel.dataset.tone = 'paper'
      for (const el of panel.querySelectorAll<HTMLElement>(TYPE)) {
        const at = el.getBoundingClientRect()
        const near = sideways ? at.left : at.top
        const far = sideways ? at.right : at.bottom
        const solid = near >= start + edge && far <= start + length - edge
        el.dataset.tone = solid && front >= far + clear ? 'night' : 'paper'
      }
      const size = `${Math.max(0, Math.min(front - start, length - edge) - edge)}px`
      box.style.width = sideways ? size : ''
      box.style.height = sideways ? '' : size
    }
    tick()
    gsap.ticker.add(tick)
    return () => { gsap.ticker.remove(tick) }
  }, [inset])

  return <div ref={tone} className="night-art__tone" data-koi-night="" />
}
