'use client'

import { usePathname } from 'next/navigation'
import { useLayoutEffect } from 'react'
import { InkStage } from '@/components/ink/InkStage'

const READABLE = ':is(main, .site-header, .site-footer) :is(p, li, dt, dd, h1, h2, h3, a, button, figcaption, span.label)'

/** Marks readable text for the koi to keep off. It only adds an attribute, so a page that has been marked costs a query. */
function markText(): void {
  const found: HTMLElement[] = []
  for (const el of document.querySelectorAll<HTMLElement>(READABLE)) {
    if (el.hasAttribute('data-koi-avoid') || el.closest('[aria-hidden="true"]')) continue
    if (el.matches('h1, h2, h3, a') || [...el.childNodes].some((node) => node.nodeType === 3 && (node.textContent ?? '').trim().length > 1)) found.push(el)
  }
  for (const el of found) el.setAttribute('data-koi-avoid', '')
}

/** The fixed koi for every vertical page. It also writes the first screen's plates on arrival and marks readable text for the koi to keep off. */
export function KoiHost() {
  const pathname = usePathname()
  useLayoutEffect(() => {
    let frame = 0
    markText()
    // Elements that arrive later are marked together, once per frame. Text that only changes its words is left alone.
    const observer = new MutationObserver((records) => {
      if (frame || !records.some((record) => [...record.addedNodes].some((node) => node.nodeType === 1))) return
      frame = window.requestAnimationFrame(() => { frame = 0; markText() })
    })
    observer.observe(document.getElementById('main')!, { childList: true, subtree: true })
    const cleanup = () => { window.cancelAnimationFrame(frame); observer.disconnect() }
    if (pathname === '/' || window.scrollY > 4) return cleanup
    const height = window.innerHeight
    const first = Array.from(document.querySelectorAll<HTMLElement>('#main [data-ink-plate][data-ink-reveal="enter"]'), (plate) => ({ plate, box: plate.getBoundingClientRect() }))
    for (const { plate, box } of first) {
      if (box.bottom <= 0 || box.top >= height * 0.8) continue
      plate.dataset.inkReveal = 'load'
      plate.dataset.inkDelay = (Math.max(0, box.top / height) * 0.9).toFixed(2)
    }
    return cleanup
  }, [pathname])
  return pathname === '/' ? null : <InkStage mode="fixed" className="koi-under" />
}
