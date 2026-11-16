'use client'

import { usePathname } from 'next/navigation'
import { useLayoutEffect } from 'react'
import { InkStage } from '@/components/ink/InkStage'

const READABLE = ':is(main, .site-header, .site-footer) :is(p, li, dt, dd, h1, h2, h3, a, button, figcaption, span.label)'

/** The fixed koi for every vertical page. It also writes the first screen's plates on arrival and marks readable text for the koi to keep off. */
export function KoiHost() {
  const pathname = usePathname()
  useLayoutEffect(() => {
    const mark = () => {
      for (const el of document.querySelectorAll<HTMLElement>(READABLE)) {
        if (el.closest('[aria-hidden="true"]')) continue
        if (el.matches('h1, h2, h3, a') || [...el.childNodes].some((node) => node.nodeType === 3 && (node.textContent ?? '').trim().length > 1)) el.setAttribute('data-koi-avoid', '')
      }
      for (const el of document.querySelectorAll<HTMLElement>('[data-koi-avoid], [data-koi-avoid] *')) {
        el.style.setProperty('--text-outline', parseFloat(getComputedStyle(el).fontSize) >= 30 ? '8px' : '5px')
      }
    }
    mark()
    window.addEventListener('resize', mark)
    const observer = new MutationObserver(mark)
    observer.observe(document.getElementById('main')!, { childList: true, subtree: true })
    const cleanup = () => { window.removeEventListener('resize', mark); observer.disconnect() }
    if (pathname === '/' || window.scrollY > 4) return cleanup
    const height = window.innerHeight
    for (const plate of document.querySelectorAll<HTMLElement>('#main [data-ink-plate][data-ink-reveal="enter"]')) {
      const box = plate.getBoundingClientRect()
      if (box.bottom <= 0 || box.top >= height * 0.8) continue
      plate.dataset.inkReveal = 'load'
      plate.dataset.inkDelay = (Math.max(0, box.top / height) * 0.9).toFixed(2)
    }
    return cleanup
  }, [pathname])
  return pathname === '/' ? null : <InkStage mode="fixed" className="koi-under" />
}
