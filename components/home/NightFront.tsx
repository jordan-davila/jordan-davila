'use client'

import gsap from 'gsap'
import { useEffect, useRef } from 'react'
import { NIGHT_TUNING } from '@/lib/ink/night'
import { INK_TUNING } from '@/lib/ink/tuning'
import { createChromeTone, createTextTone, loadNightField, type NightField } from './nightField'

const TYPE = '.night__heading .label, .night__line, .work-item__name, .work-item__years, .work-item__label, .work-item__what, .frame'
const GROUND = INK_TUNING.kinds.ground
const ARRIVAL_BOUND = 0.15 // Measured arrival-map maximum above x: 0.12582, rounded up for filtering and crop.
const LOAD_WITHIN = 2 // The flood's maps load after the first scroll, or once the night is this many viewports away.
const RECHECK = 30 // Frames between two looks at a page that stands still, for type that moved on its own.

/** Turns the night's type and the chrome white where the flood is dark under them, along the ink front while it crosses them. */
export function NightFront({ inset }: { inset: number }) {
  const tone = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const box = tone.current
    const art = box?.parentElement
    const panel = document.querySelector<HTMLElement>('#galaxy .night')
    if (!box || !art || !panel) return
    const type = createTextTone(panel)
    let field: NightField | null = null
    let chrome: ReturnType<typeof createChromeTone> | null = null
    let asked = false, alive = true, last = '', idle = 0
    const load = () => {
      asked = true
      loadNightField().then((loaded) => {
        if (!alive || !loaded) return
        field = loaded
        chrome = createChromeTone()
      }).catch(() => { field = null })
    }
    const tick = () => {
      const ground = [...art.querySelectorAll<HTMLElement>('.night-art__ground')].find((el) => el.offsetWidth > 0)
      const space = document.querySelector<HTMLElement>('[data-koi-space]')
      const mode = document.documentElement.dataset.sheet
      if (!ground || !space || !mode) return
      const rect = ground.getBoundingClientRect()
      const sideways = mode === 'sideways'
      const start = sideways ? rect.left : rect.top
      const length = sideways ? rect.width : rect.height
      if (!asked && (window.scrollY > 0 || start < (sideways ? innerWidth : innerHeight) * (1 + LOAD_WITHIN))) load()
      const plate = window.__ink?.plates.find((entry) => entry.id === 'ground-night' && entry.box[2] > 1 && entry.box[3] > 1)
      const complete = document.documentElement.dataset.ink === 'off' || (plate?.ready && ground.dataset.inkState === 'inked')
      const progress = complete ? 1 : plate?.ready ? plate.progress : 0
      const key = `${rect.left}|${rect.top}|${rect.width}|${rect.height}|${progress}|${!!field}`
      if (key === last && ++idle < RECHECK) return
      last = key
      idle = 0
      const edge = (inset + NIGHT_TUNING.inset - 170) * length / 1792
      if (field) {
        chrome?.update(field, ground, space, progress)
        type(field, ground, space, progress)
      } else {
        // Until the maps are here, whole boxes turn once the page of ink is dry under them.
        for (const el of panel.querySelectorAll<HTMLElement>(TYPE)) {
          const at = el.getBoundingClientRect()
          el.dataset.tone = complete && (sideways ? at.left : at.top) >= start + edge && (sideways ? at.right : at.bottom) <= start + length - edge ? 'night' : 'paper'
        }
      }
      if (panel.dataset.tone !== 'paper') panel.dataset.tone = 'paper'
      const LEAD = GROUND.ragged * 0.5 + GROUND.soft, TAIL = GROUND.ragged * 0.5 + GROUND.dry
      const NOISE_BOUND = 0.5 * (GROUND.blot + 1.7 * GROUND.fibre + GROUND.tooth) * GROUND.ragged
      const dryShare = Math.max(0, progress * (1 + LEAD + TAIL) - LEAD - NOISE_BOUND - GROUND.dry - ARRIVAL_BOUND)
      const front = complete ? length : dryShare * length
      const size = `${Math.max(0, Math.min(front, length - edge) - edge)}px`
      box.style.width = sideways ? size : ''
      box.style.height = sideways ? '' : size
    }
    tick()
    gsap.ticker.add(tick)
    return () => { alive = false; gsap.ticker.remove(tick); chrome?.stop() }
  }, [inset])

  return <div ref={tone} className="night-art__tone" data-koi-night="" />
}
