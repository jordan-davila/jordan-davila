'use client'

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { InkPlate } from '@/components/Plate'
import { getLenis, SCROLL_TUNING } from '@/lib/scroll'
import type { SheetPoint } from './paintings'

type Props = { far: string; near: string; focus: SheetPoint; farFocus?: SheetPoint; sun: SheetPoint; sunPhone: SheetPoint; nearFit?: 'cover' | 'contain'; nearClassName?: string; children?: ReactNode }

const FILL: CSSProperties = { aspectRatio: 'auto' }

/** The opening painting in three depths that part on vertical scroll: the sun and the far wash under the koi, the near subject over it. */
export function PaintedArt({ far, near, focus, farFocus, sun, sunPhone, nearFit = 'cover', nearClassName = '', children }: Props) {
  const sunRef = useRef<HTMLDivElement>(null)
  const farRef = useRef<HTMLDivElement>(null)
  const nearRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const layers = [
      [sunRef, 'sun'],
      [farRef, 'far'],
      [nearRef, 'near'],
    ] as const
    let last = NaN
    // Written inside Lenis's scroll callback when it runs, so the ink stage measures the moved boxes in the same frame.
    const drift = () => {
      const y = reduced.matches ? 0 : Math.max(0, Math.min(window.scrollY, window.innerHeight * 2))
      if (y === last) return
      last = y
      for (const [ref, depth] of layers) {
        if (ref.current) ref.current.style.transform = y ? `translate3d(0, ${(y * SCROLL_TUNING[depth] * SCROLL_TUNING.parallax).toFixed(2)}px, 0)` : ''
      }
    }
    const reset = () => {
      last = NaN
      drift()
    }
    let detach: (() => void) | null = null
    const attach = () => {
      const lenis = getLenis()
      if (lenis && !detach) detach = lenis.on('scroll', drift)
    }
    const onScroll = () => {
      attach()
      drift()
    }
    const frame = requestAnimationFrame(attach)
    reduced.addEventListener('change', reset)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', reset)
    window.addEventListener('nijimi:scroll-tuning', reset)
    drift()
    return () => {
      cancelAnimationFrame(frame)
      detach?.()
      reduced.removeEventListener('change', reset)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', reset)
      window.removeEventListener('nijimi:scroll-tuning', reset)
    }
  }, [])

  const place = { '--fx': focus[0], '--fy': focus[1], '--sun-u': sun[0], '--sun-v': sun[1], '--sun-pu': sunPhone[0], '--sun-pv': sunPhone[1] } as CSSProperties
  return (
    <div className="painted__art" style={place}>
      <div ref={sunRef} className="painted__layer painted__layer--sun" aria-hidden="true">
        <span className="painted__sun" />
      </div>
      <div ref={farRef} className="painted__layer painted__layer--far">
        <InkPlate plate={far} layer="under" reveal="load" delay={0.1} duration={2.4} fit="cover" focus={farFocus ?? focus} className="painted__plate" style={FILL} />
      </div>
      <div ref={nearRef} className="painted__layer painted__layer--near">
        <InkPlate plate={near} layer="over" reveal="load" delay={0.55} duration={2.8} fit={nearFit} focus={focus} backing="shape" className={`painted__plate ${nearClassName}`} style={FILL} />
      </div>
      {children}
    </div>
  )
}
