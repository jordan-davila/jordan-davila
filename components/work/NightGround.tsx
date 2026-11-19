'use client'

import { useEffect, useRef, type CSSProperties } from 'react'
import { InkPlate } from '@/components/Plate'

const FILL: CSSProperties = { aspectRatio: 'auto' }

/** A night page's ink: a flood poured down the first screen on load, the ground under the rest of the page and the footer, stars, and the tone box the header reads. */
export function NightGround() {
  const body = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const box = body.current
    const footer = document.querySelector<HTMLElement>('.site-footer')
    if (!box) return
    const fit = () => {
      const top = box.getBoundingClientRect().top + window.scrollY
      const end = footer ? footer.getBoundingClientRect().bottom + window.scrollY : document.documentElement.scrollHeight
      box.style.height = `${Math.max(0, Math.round(end - top))}px`
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(document.body)
    return () => observer.disconnect()
  }, [])

  return (
    <div className="night-page" aria-hidden="true">
      <InkPlate plate="ground-night" night layer="under" reveal="load" duration={1.6} fit="cover" rotate={90} focus={[0.5, 0.15]} className="night-page__flood" style={FILL} />
      <div ref={body} className="night-page__body">
        <InkPlate plate="ground-night" night layer="under" reveal="none" fit="cover" className="night-page__ground" style={FILL} />
      </div>
      <InkPlate plate="tex-stars" layer="under" reveal="load" delay={0.9} duration={2.4} fit="cover" className="night-page__stars" style={FILL} />
      <div className="night-page__tone" data-koi-night="" />
    </div>
  )
}
