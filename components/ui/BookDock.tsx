'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { BookButton } from './BookButton'

const OTHERS = 'main .book, .site-footer'

/** The booking action at the bottom right of wide windows, on the line of the sheet's progress. It steps aside while another booking action or the footer is on screen. */
export function BookDock() {
  const pathname = usePathname()
  const dock = useRef<HTMLElement>(null)
  const [away, setAway] = useState(true)

  useEffect(() => {
    const seen = new Set<Element>()
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) seen.add(entry.target)
        else seen.delete(entry.target)
      }
      setAway(seen.size > 0)
    })
    let watched: Element[] = []
    const watch = () => {
      const next = [...document.querySelectorAll(OTHERS)]
      if (next.length === watched.length && next.every((el, i) => el === watched[i])) return
      watched = next
      observer.disconnect()
      seen.clear()
      for (const el of next) observer.observe(el)
      if (!next.length) setAway(false)
    }
    watch()
    const changes = new MutationObserver(watch)
    changes.observe(document.body, { childList: true, subtree: true })
    return () => { changes.disconnect(); observer.disconnect() }
  }, [pathname])

  return (
    <aside ref={dock} aria-label="Booking" className="book-dock" data-no-feed="" data-tone-watch="" data-away={away ? '' : undefined} inert={away}>
      <BookButton />
    </aside>
  )
}
