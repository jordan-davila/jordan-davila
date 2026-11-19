'use client'

import { useEffect, useRef } from 'react'

/** Turns on the entry motion for its page and marks each block as it enters; without it, or with reduced motion, everything is simply shown. */
export function Entrances() {
  const mark = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const page = mark.current?.closest<HTMLElement>('.body-a')
    if (!page || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const blocks = [...page.querySelectorAll<HTMLElement>('[data-a-rise], [data-a-head]')]
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting && entry.boundingClientRect.top > 0) continue
        ;(entry.target as HTMLElement).dataset.in = ''
        observer.unobserve(entry.target)
      }
    }, { rootMargin: '0px 0px -6% 0px' })
    for (const block of blocks) observer.observe(block)
    page.dataset.aReady = ''
    return () => {
      observer.disconnect()
      delete page.dataset.aReady
      for (const block of blocks) delete block.dataset.in
    }
  }, [])
  return <span ref={mark} hidden />
}
