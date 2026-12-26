'use client'

import { useEffect, useRef } from 'react'
import { isStill, onMotion } from '@/lib/motion'

/** Turns on the entry motion for its page and marks each block as it enters. Blocks already on screen are never hidden; while motion is still, everything is simply shown. */
export function Entrances() {
  const mark = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const page = mark.current?.closest<HTMLElement>('.body-a')
    if (!page) return
    const blocks = [...page.querySelectorAll<HTMLElement>('[data-a-rise], [data-a-head], [data-a-press]')]
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting && entry.boundingClientRect.top > 0) continue
        ;(entry.target as HTMLElement).dataset.in = ''
        observer.unobserve(entry.target)
      }
    }, { rootMargin: '0px 0px -6% 0px' })
    const stop = () => {
      observer.disconnect()
      delete page.dataset.aReady
    }
    const start = () => {
      const tops = blocks.map((block) => block.getBoundingClientRect().top)
      blocks.forEach((block, i) => {
        if (tops[i] < window.innerHeight) block.dataset.in = ''
        else observer.observe(block)
      })
      page.dataset.aReady = ''
    }
    const follow = (still: boolean) => { if (still) stop(); else start() }
    follow(isStill())
    const off = onMotion(follow)
    return () => {
      off()
      stop()
      for (const block of blocks) delete block.dataset.in
    }
  }, [])
  return <span ref={mark} hidden />
}
