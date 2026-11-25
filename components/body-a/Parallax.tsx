'use client'

import { useEffect, useRef } from 'react'

/** Moves the hero painting's depths a few pixels against the mouse, eased by CSS; off on touch screens, under reduced motion and while the hero is out of view. */
export function Parallax() {
  const mark = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const art = mark.current?.closest<HTMLElement>('.a-hero__art')
    if (!art) return
    const hover = matchMedia('(hover: hover) and (pointer: fine)')
    const still = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0, x = 0, y = 0, seen = false, on = false
    const write = () => {
      frame = 0
      art.style.setProperty('--a-par-x', (on && seen ? x : 0).toFixed(3))
      art.style.setProperty('--a-par-y', (on && seen ? y : 0).toFixed(3))
    }
    const queue = () => { if (!frame) frame = requestAnimationFrame(write) }
    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      x = Math.max(-1, Math.min(1, (event.clientX / window.innerWidth) * 2 - 1))
      y = Math.max(-1, Math.min(1, (event.clientY / window.innerHeight) * 2 - 1))
      queue()
    }
    const leave = () => { x = 0; y = 0; queue() }
    const view = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; queue() })
    const stop = () => {
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', leave)
      view.disconnect()
    }
    const sync = () => {
      const want = hover.matches && !still.matches
      if (want === on) return
      on = want
      if (on) {
        art.dataset.aPar = ''
        window.addEventListener('pointermove', move, { passive: true })
        document.documentElement.addEventListener('pointerleave', leave)
        view.observe(art)
      } else {
        stop()
        delete art.dataset.aPar
        x = y = 0
        queue()
      }
    }
    sync()
    hover.addEventListener('change', sync)
    still.addEventListener('change', sync)
    return () => {
      hover.removeEventListener('change', sync)
      still.removeEventListener('change', sync)
      stop()
      cancelAnimationFrame(frame)
      delete art.dataset.aPar
      art.style.removeProperty('--a-par-x')
      art.style.removeProperty('--a-par-y')
    }
  }, [])
  return <span ref={mark} hidden />
}
