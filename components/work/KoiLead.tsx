'use client'

import { useEffect, useRef } from 'react'
import { SIDEWAYS_QUERY } from '@/lib/sideways'

/** The first point of a project page's koi path: it copies the hero's rest spot (place, heading and size), so the authored path below starts where the opening leaves the koi. */
export function KoiLead() {
  const point = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = point.current
    const page = el?.closest<HTMLElement>('article')
    const hold = page?.querySelector<HTMLElement>('[data-koi-anchor][data-koi-hold]')
    if (!el || !page || !hold) return
    const wide = window.matchMedia(SIDEWAYS_QUERY)
    const place = () => {
      const phone = !wide.matches
      const size = parseFloat((phone ? hold.dataset.koiSizePhone : hold.dataset.koiSize) ?? '') || (phone ? 46 : 22)
      const heading = parseFloat((phone ? hold.dataset.koiHeadingPhone ?? hold.dataset.koiHeading : hold.dataset.koiHeading) ?? '0') || 0
      const box = hold.getBoundingClientRect(), base = page.getBoundingClientRect()
      const reach = 0.47 * size * window.innerWidth / 100, turn = heading * Math.PI / 180
      el.style.left = `${box.left + box.width / 2 - base.left + Math.cos(turn) * reach}px`
      el.style.top = `${box.top + box.height / 2 - base.top + Math.sin(turn) * reach}px`
      el.dataset.koiSize = String(size)
      el.dataset.koiHeading = String(heading)
      el.dataset.koiPath = ''
    }
    place()
    const sized = new ResizeObserver(place)
    sized.observe(page)
    return () => { sized.disconnect(); delete el.dataset.koiPath }
  }, [])
  return <div ref={point} className="koi-lead" aria-hidden="true" />
}
