'use client'

import { usePathname } from 'next/navigation'
import { useLayoutEffect } from 'react'
import { InkStage } from '@/components/ink/InkStage'

/** The fixed koi for every vertical page, and the first screen's plates written on arrival instead of by a scroll that has not happened. */
export function KoiHost() {
  const pathname = usePathname()
  useLayoutEffect(() => {
    if (pathname === '/' || window.scrollY > 4) return
    const height = window.innerHeight
    for (const plate of document.querySelectorAll<HTMLElement>('#main [data-ink-plate][data-ink-reveal="enter"]')) {
      const box = plate.getBoundingClientRect()
      if (box.bottom <= 0 || box.top >= height * 0.8) continue
      plate.dataset.inkReveal = 'load'
      plate.dataset.inkDelay = (Math.max(0, box.top / height) * 0.9).toFixed(2)
    }
  }, [pathname])
  return pathname === '/' ? null : <InkStage mode="fixed" className="koi-under" />
}
