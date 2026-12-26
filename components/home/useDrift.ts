'use client'

import { useEffect, type RefObject } from 'react'
import { isStill, onMotion } from '@/lib/motion'
import { SCROLL_TUNING } from '@/lib/scroll'
import { SIDEWAYS_QUERY } from '@/lib/sideways'

/** A painted layer, the depth it lies at and, where text follows close behind it, the share of that depth it uses. */
export type Layer = readonly [RefObject<HTMLElement | null>, 'sun' | 'far' | 'near', number?]

/** Gives the layers of a sideways panel their depth: each returns a share of the sheet's movement, so far ones lag and near ones run ahead. Flat when stacked or still. */
export function useDrift(root: RefObject<HTMLElement | null>, layers: readonly Layer[]) {
  useEffect(() => {
    const el = root.current
    if (!el) return
    const sideways = matchMedia(SIDEWAYS_QUERY)
    let frame = 0
    const drift = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const moving = sideways.matches && !isStill()
        const left = el.parentElement?.getBoundingClientRect().left ?? 0
        for (const [ref, depth, share = 1] of layers) {
          if (ref.current) ref.current.style.transform = moving ? `translateX(${-left * SCROLL_TUNING[depth] * share * SCROLL_TUNING.parallax}px)` : 'none'
        }
      })
    }
    const offMotion = onMotion(drift)
    sideways.addEventListener('change', drift)
    window.addEventListener('scroll', drift, { passive: true })
    window.addEventListener('resize', drift)
    window.addEventListener('nijimi:scroll-tuning', drift)
    drift()
    return () => {
      cancelAnimationFrame(frame)
      offMotion()
      sideways.removeEventListener('change', drift)
      window.removeEventListener('scroll', drift)
      window.removeEventListener('resize', drift)
      window.removeEventListener('nijimi:scroll-tuning', drift)
    }
    // The refs are made once by the caller.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}
