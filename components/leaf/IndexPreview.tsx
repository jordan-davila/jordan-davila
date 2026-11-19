'use client'

import gsap from 'gsap'
import { useEffect, useRef } from 'react'

/** The painting that floats beside the pointer over an index row, and beside the row on keyboard focus. Fine pointers only. */
export function IndexPreview() {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const box = ref.current
    const root = box?.closest<HTMLElement>('[data-index-rows]')
    const img = box?.querySelector('img')
    if (!box || !root || !img || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const xTo = gsap.quickTo(box, 'x', { duration: calm ? 0 : 0.5, ease: 'power3.out' })
    const yTo = gsap.quickTo(box, 'y', { duration: calm ? 0 : 0.5, ease: 'power3.out' })
    let shown = '', px = 0, py = 0
    const place = (x: number, y: number, jump: boolean) => {
      const w = box.offsetWidth, h = box.offsetHeight
      const left = x + 36 + w > window.innerWidth - 16 ? x - 36 - w : x + 36
      const top = Math.min(window.innerHeight - h - 16, Math.max(16, y - h * 0.5))
      if (jump) gsap.set(box, { x: left, y: top })
      xTo(left); yTo(top)
    }
    const show = (row: HTMLElement | null, x: number, y: number) => {
      const src = row?.dataset.preview ?? ''
      if (src === shown) return
      const first = !shown
      shown = src
      if (!src) { box.removeAttribute('data-on'); return }
      img.src = src
      box.setAttribute('data-on', '')
      place(x, y, first)
    }
    const rowOf = (target: EventTarget | null) => (target instanceof Element ? target.closest<HTMLElement>('[data-index-row]') : null)
    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      px = event.clientX; py = event.clientY
      show(rowOf(event.target), px, py)
      if (shown) place(px, py, false)
    }
    const leave = () => show(null, px, py)
    const focus = (event: FocusEvent) => {
      const row = rowOf(event.target)
      if (!row || !row.matches(':has(:focus-visible)')) return
      const rect = row.getBoundingClientRect()
      show(row, rect.left + rect.width * 0.6, rect.top + rect.height * 0.5)
    }
    const blur = (event: FocusEvent) => { if (!root.contains(event.relatedTarget as Node | null)) show(null, px, py) }
    root.addEventListener('pointermove', move)
    root.addEventListener('pointerleave', leave)
    root.addEventListener('focusin', focus)
    root.addEventListener('focusout', blur)
    return () => {
      root.removeEventListener('pointermove', move)
      root.removeEventListener('pointerleave', leave)
      root.removeEventListener('focusin', focus)
      root.removeEventListener('focusout', blur)
    }
  }, [])

  return (
    <span ref={ref} className="index-preview" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element -- a pointer-following plate preview: decorative, swapped by src, sized by its box */}
      <img alt="" decoding="async" draggable={false} />
    </span>
  )
}
