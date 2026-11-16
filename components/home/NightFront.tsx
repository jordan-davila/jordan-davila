'use client'

import gsap from 'gsap'
import { useEffect, useRef } from 'react'

const TYPE = '.night__heading .label, .night__line, .work-item__name, .work-item__years, .work-item__label, .work-item__what, .frame'

type Props = { inset: number; reach: number; lag: number }

/** Follows the night's wet front, so type, rods and the header's tone box flip where the ink has reached and not at a box edge. */
export function NightFront({ inset, reach, lag }: Props) {
  const tone = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const box = tone.current
    const art = box?.parentElement
    const panel = document.querySelector<HTMLElement>('#galaxy .night')
    if (!box || !art || !panel) return
    let frames = 0
    let last = NaN
    const tick = () => {
      const ground = [...art.querySelectorAll<HTMLElement>('.night-art__ground')].find((el) => el.offsetWidth > 0)
      if (!ground) return
      const rect = ground.getBoundingClientRect()
      const sideways = document.documentElement.dataset.sheet === 'sideways'
      const start = sideways ? rect.left : rect.top
      const length = sideways ? rect.width : rect.height
      const view = sideways ? window.innerWidth : window.innerHeight
      if (start > view * 1.5 || start + length < -view * 0.5) return
      const stage = document.documentElement.dataset.ink === 'on' ? window.__ink : undefined
      const plate = stage?.plates.find((entry) => entry.id === 'ground-night' && entry.box[2] > 1)
      const progress = stage ? (plate?.progress ?? 0) : 1
      const front = progress >= 0.995 ? length * 2 : Math.round(progress * length * reach - lag * length)
      if (frames++ % 12 === 0) {
        for (const el of panel.querySelectorAll<HTMLElement>(TYPE)) {
          const at = el.getBoundingClientRect()
          el.style.setProperty('--o', `${Math.round((sideways ? at.left : at.top) - start)}px`)
        }
      }
      if (front === last) return
      last = front
      panel.style.setProperty('--night-front', `${front}px`)
      const edge = (inset * length) / 1792
      const size = `${Math.max(0, Math.min(front, length - edge) - edge)}px`
      box.style.width = sideways ? size : ''
      box.style.height = sideways ? '' : size
    }
    gsap.ticker.add(tick)
    return () => {
      gsap.ticker.remove(tick)
      panel.style.removeProperty('--night-front')
    }
  }, [inset, lag, reach])

  return <div ref={tone} className="night-art__tone" data-koi-night="" />
}
