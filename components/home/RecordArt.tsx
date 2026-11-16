'use client'

import { InkPlate } from '@/components/Plate'
import { useEffect, useRef } from 'react'
import { SIDEWAYS_QUERY } from '@/lib/sideways'
import { RECORD } from './Record'
import { placement } from './placement'

/** Share of the track's movement each layer gives back: the sun and far ridge lag, the near mountain runs ahead. */
const DEPTH = { sun: 0.3, far: 0.22, near: -0.1 }

/** The record's three depths: sun and far ridge behind the koi, the near mountain in front of it. */
export function RecordArt() {
  const root = useRef<HTMLDivElement>(null)
  const far = useRef<HTMLDivElement>(null)
  const near = useRef<HTMLDivElement>(null)
  const sun = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = root.current
    if (!el) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const sideways = matchMedia(SIDEWAYS_QUERY)
    const layers = [
      [sun, DEPTH.sun],
      [far, DEPTH.far],
      [near, DEPTH.near],
    ] as const
    let frame = 0
    const drift = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const moving = sideways.matches && !reduced.matches
        const left = el.parentElement?.getBoundingClientRect().left ?? 0
        for (const [ref, depth] of layers) {
          if (ref.current) ref.current.style.transform = moving ? `translateX(${-left * depth}px)` : 'none'
        }
      })
    }
    reduced.addEventListener('change', drift)
    sideways.addEventListener('change', drift)
    window.addEventListener('scroll', drift, { passive: true })
    window.addEventListener('resize', drift)
    drift()
    return () => {
      cancelAnimationFrame(frame)
      reduced.removeEventListener('change', drift)
      sideways.removeEventListener('change', drift)
      window.removeEventListener('scroll', drift)
      window.removeEventListener('resize', drift)
    }
  }, [])

  return (
    <div ref={root} className="record-art" style={placement(RECORD)}>
      <span ref={sun} className="record-art__sun" />
      <div ref={far} className="record-art__far">
        <InkPlate plate="paint-ridge-far" layer="under" reveal="enter" className="record-art__plate" />
      </div>
      <div ref={near} className="record-art__near">
        <InkPlate plate="paint-ridge-near" layer="over" reveal="enter" backing="shape" className="record-art__plate" />
      </div>
    </div>
  )
}
