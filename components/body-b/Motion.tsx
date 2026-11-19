'use client'

import { useEffect, useRef } from 'react'

/** Entrances for the body: rows and sections settle once as they enter the view, and nothing is hidden without script or with reduced motion. */
export function Motion() {
  const mark = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const root = mark.current?.closest<HTMLElement>('.body-b')
    if (!root || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const items = Array.from(root.querySelectorAll<HTMLElement>('[data-b-in]'))
    const view = window.innerHeight
    for (const el of items) if (el.getBoundingClientRect().top < view) el.dataset.in = ''
    root.dataset.bMotion = ''
    const observer = new IntersectionObserver((entries) => {
      let order = 0
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        const el = entry.target as HTMLElement
        el.style.setProperty('--b-order', String(Math.min(order++, 6)))
        el.dataset.in = ''
        observer.unobserve(el)
      }
    }, { rootMargin: '0px 0px -6% 0px' })
    for (const el of items) if (el.dataset.in === undefined) observer.observe(el)
    return () => { observer.disconnect(); delete root.dataset.bMotion; for (const el of items) { delete el.dataset.in; el.style.removeProperty('--b-order') } }
  }, [])
  return <span ref={mark} hidden />
}
