'use client'

import { useEffect, useRef, useState } from 'react'
import { roman } from './text'

/** The desktop chapter index tracks cached headings and steps aside over the hero and full-width media. */
export function ChapterIndex({ items }: { items: { id: string; title: string }[] }) {
  const nav = useRef<HTMLElement>(null)
  const [current, setCurrent] = useState(-1)
  const [on, setOn] = useState(false)
  useEffect(() => {
    const el = nav.current
    const page = el?.closest<HTMLElement>('.body-a')
    if (!el || !page) return
    const desktop = matchMedia('(min-width: 64rem) and (min-height: 36rem)')
    let stop: (() => void) | undefined
    const sync = () => {
      stop?.()
      stop = undefined
      if (!desktop.matches) {
        setCurrent(-1)
        setOn(false)
        return
      }
      const heads = items.map((item) => page.querySelector<HTMLElement>(`#${CSS.escape(item.id)}`))
      const body = page.querySelector<HTMLElement>('.a-body')
      const bleeds = [...page.querySelectorAll<HTMLElement>('[data-a-bleed]')]
      let frame = 0
      const read = () => {
        frame = 0
        const line = window.innerHeight * 0.62
        let active = -1
        heads.forEach((head, i) => { if (head && head.getBoundingClientRect().top <= line) active = i })
        const box = el.getBoundingClientRect()
        const bounds = body?.getBoundingClientRect()
        const covered = bleeds.some((bleed) => { const r = bleed.getBoundingClientRect(); return r.top < box.bottom + 24 && r.bottom > box.top - 24 })
        setCurrent(active)
        setOn(!!bounds && bounds.top < box.top - 24 && bounds.bottom > box.bottom + 24 && !covered)
      }
      const queue = () => { if (!frame) frame = requestAnimationFrame(read) }
      // The guide line breaks where full-width media crosses it, since the media is painted under the DOM.
      const part = () => {
        if (!body) return
        const top = body.getBoundingClientRect().top
        const x = parseFloat(getComputedStyle(body, '::before').left)
        const gaps = bleeds.map((bleed) => (bleed.querySelector('.bleed-media') ?? bleed).getBoundingClientRect()).filter((r) => r.height && r.left < x && r.right > x).map((r) => [Math.round(r.top - top - 16), Math.round(r.bottom - top + 16)])
        body.style.setProperty('--a-guide-mask', gaps.length ? `linear-gradient(to bottom, ${gaps.map(([a, b]) => `#000 ${a}px, transparent ${a}px ${b}px, #000 ${b}px`).join(', ')})` : 'none')
      }
      const observer = new ResizeObserver(() => { part(); queue() })
      observer.observe(page)
      if (body) observer.observe(body)
      for (const chapter of page.querySelectorAll<HTMLElement>('[data-a-chapter], [data-a-bleed]')) observer.observe(chapter)
      queue()
      window.addEventListener('scroll', queue, { passive: true })
      window.addEventListener('resize', queue)
      stop = () => {
        cancelAnimationFrame(frame)
        observer.disconnect()
        window.removeEventListener('scroll', queue)
        window.removeEventListener('resize', queue)
        body?.style.removeProperty('--a-guide-mask')
      }
    }
    sync()
    desktop.addEventListener('change', sync)
    return () => { stop?.(); desktop.removeEventListener('change', sync) }
  }, [items])
  return (
    <nav ref={nav} className="a-index" aria-label="Chapters" data-on={on ? '' : undefined} data-no-feed="">
      <ol>
        {items.map((item, i) => (
          <li key={item.id}>
            <a className="a-index__link" href={`#chapter-${item.id}`} aria-label={item.title} aria-current={i === current ? 'location' : undefined}>
              <span className="a-index__numeral" aria-hidden="true">{roman(i + 1)}</span>
              <span className="a-index__dot" aria-hidden="true" />
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}
