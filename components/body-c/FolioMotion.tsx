'use client'

import { useEffect, useRef } from 'react'

/** Entrances for body version C: each `[data-rise]` block settles once as it enters. Reduced motion leaves everything in place. */
export function FolioMotion() {
  const mark = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const page = mark.current?.closest<HTMLElement>('.body-c')
    if (!page || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const seen = new WeakSet<Element>()
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        ;(entry.target as HTMLElement).dataset.in = ''
        observer.unobserve(entry.target)
      }
    }, { rootMargin: '0px 0px -6% 0px' })
    const watch = () => {
      for (const el of page.querySelectorAll('[data-rise]')) {
        if (seen.has(el)) continue
        seen.add(el)
        observer.observe(el)
      }
    }
    page.dataset.motion = ''
    watch()
    const added = new MutationObserver(watch)
    added.observe(page, { childList: true, subtree: true })
    return () => { observer.disconnect(); added.disconnect(); delete page.dataset.motion }
  }, [])
  return <span ref={mark} hidden />
}
