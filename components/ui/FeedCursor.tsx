'use client'

import { useEffect, useRef } from 'react'

const TAKEN = 'a, button, input, textarea, select, summary, label, video, dialog, [data-frame], [data-no-feed]'

/** A small vermilion ring over empty paper on fine pointers. It fills while the button is down. */
export function FeedCursor() {
  const ring = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ring.current
    if (!el || !window.matchMedia('(pointer: fine)').matches) return
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return
      el.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`
      const target = event.target as Element | null
      el.toggleAttribute('data-on', Boolean(target?.closest('main')) && !target?.closest(TAKEN))
    }
    const onDown = () => el.toggleAttribute('data-pressed', el.hasAttribute('data-on'))
    const onUp = () => el.removeAttribute('data-pressed')
    const onOut = () => el.removeAttribute('data-on')
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })
    window.addEventListener('pointerup', onUp, { passive: true })
    document.documentElement.addEventListener('pointerleave', onOut)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      document.documentElement.removeEventListener('pointerleave', onOut)
    }
  }, [])

  return <div ref={ring} className="feed-cursor" aria-hidden="true" />
}
