'use client'

import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useEffect, type RefObject } from 'react'
import { prefersReducedMotion } from '@/lib/sideways'

gsap.registerPlugin(ScrollTrigger)

/** Live switch for the arrival of every leaf, set by the Leaves tweak section. */
export const LEAF_TUNING = { enabled: true }

/** Rebuilds every leaf's arrival after a tuning or type change. */
export function refreshLeafMotion(): void {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event('nijimi:leaf-tuning'))
}

const PARTS = '[data-leaf-rule], [data-leaf-wash], [data-leaf-ink], [data-leaf-dot], [data-leaf-rise], [data-leaf-stamp], .lines__inner'

type Part = { el: HTMLElement; y: number; x: number; h: number; kind: 'rule' | 'vrule' | 'wash' | 'ink' | 'dot' | 'rise' | 'stamp' | 'line' }

const kindOf = (el: HTMLElement): Part['kind'] =>
  el.dataset.leafRule === 'v' ? 'vrule' : el.dataset.leafRule !== undefined ? 'rule' : el.dataset.leafWash !== undefined ? 'wash' : el.dataset.leafInk !== undefined ? 'ink'
    : el.dataset.leafDot !== undefined ? 'dot' : el.dataset.leafStamp !== undefined ? 'stamp' : el.dataset.leafRise !== undefined ? 'rise' : 'line'

/** True when leaves stand still: reduced motion, `?ink=off` or the tweak switch. */
export function leafStill(): boolean {
  return !LEAF_TUNING.enabled || prefersReducedMotion() || new URLSearchParams(window.location.search).get('ink') === 'off'
}

/** One scrubbed, reversible timeline for a leaf, in pixels of scroll: each part arrives as it enters the lower third of the window, rows left to right. */
export function buildLeafTimeline(leaf: HTMLElement): gsap.core.Timeline | null {
  const vh = window.innerHeight
  const style = getComputedStyle(leaf)
  const stagger = (parseFloat(style.getPropertyValue('--leaf-stagger')) || 0.03) * vh
  const rise = parseFloat(style.getPropertyValue('--leaf-rise')) || 1.1
  const box = leaf.getBoundingClientRect()
  const parts: Part[] = []
  leaf.querySelectorAll<HTMLElement>(PARTS).forEach((el) => {
    if (el.closest('[data-leaf]') !== leaf) return
    const kind = kindOf(el)
    const rect = (kind === 'line' ? el.parentElement ?? el : el).getBoundingClientRect()
    if (rect.width === 0 && rect.height === 0) return
    parts.push({ el, kind, y: rect.top - box.top, x: rect.left, h: rect.height })
  })
  if (!parts.length) return null

  const begin = window.scrollY + box.top - vh * 0.92
  const room = ScrollTrigger.maxScroll(window) - Math.max(0, begin)
  if (room < 24) return null

  parts.sort((a, b) => a.y - b.y || a.x - b.x)
  const tl = gsap.timeline({ paused: true, defaults: { overwrite: false } })
  let rowY = -1e9, rowX = 0, column = -1
  for (const part of parts) {
    if (part.kind === 'line' || part.kind === 'rise') {
      if (part.y - rowY > 6) { rowY = part.y; rowX = part.x; column = 0 } else if (part.x - rowX > 24) { rowX = part.x; column += 1 }
    }
    const lag = part.kind === 'line' || part.kind === 'rise' ? Math.min(column, 8) * stagger : 0
    const at = Math.max(0, part.y - vh * 0.05) + lag
    const { el } = part
    if (part.kind === 'rule') tl.fromTo(el, { scaleX: 0 }, { scaleX: 1, duration: vh * 0.34, ease: 'power2.out' }, at)
    else if (part.kind === 'vrule') tl.fromTo(el, { scaleY: 0 }, { scaleY: 1, duration: Math.max(vh * 0.3, Math.min(part.h, vh * 0.7)), ease: 'power1.out' }, at + vh * 0.04)
    else if (part.kind === 'ink') tl.fromTo(el, { '--ink-progress': 0 }, { '--ink-progress': 1, duration: Math.max(vh * 0.3, box.height - part.y * 2 + vh * 0.12), ease: 'none' }, at + vh * 0.12)
    else if (part.kind === 'wash') tl.fromTo(el, { scaleX: 0, opacity: 0.4 }, { scaleX: 1, opacity: 1, duration: vh * 0.5, ease: 'power2.out' }, at)
    else if (part.kind === 'dot') tl.fromTo(el, { scale: 0 }, { scale: 1, duration: vh * 0.14, ease: 'back.out(2.4)' }, at + vh * 0.06)
    else if (part.kind === 'stamp') tl.fromTo(el, { scale: 1.5, opacity: 0, rotation: -7 }, { scale: 1, opacity: 1, rotation: 0, duration: vh * 0.12, ease: 'power3.in' }, at + vh * 0.2)
    else if (part.kind === 'rise') tl.fromTo(el, { y: part.h * 0.35 + 18 * rise, opacity: 0 }, { y: 0, opacity: 1, duration: vh * 0.26, ease: 'power3.out' }, at + vh * 0.06)
    else tl.fromTo(el, { yPercent: rise * 100, rotation: 2.2 }, { yPercent: 0, rotation: 0, duration: vh * 0.26, ease: 'power3.out' }, at + vh * 0.06)
  }
  ScrollTrigger.create({ animation: tl, trigger: leaf, start: 'top 92%', end: `+=${Math.min(tl.duration(), room)}`, scrub: true, invalidateOnRefresh: false })
  return tl
}

/** Runs a leaf's arrival and rebuilds it when its lines are re-split, its box changes or the tuning changes. */
export function useLeafMotion(ref: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const leaf = ref.current
    if (!leaf) return
    let ctx: gsap.Context | null = null, timer = 0, width = 0, height = 0
    const build = () => {
      ctx?.revert()
      ctx = null
      leaf.toggleAttribute('data-leaf-still', leafStill())
      if (leafStill()) return
      ctx = gsap.context(() => { buildLeafTimeline(leaf) }, leaf)
    }
    const queue = () => { window.clearTimeout(timer); timer = window.setTimeout(build, 60) }
    const sized = new ResizeObserver(([entry]) => {
      const { width: w, height: h } = entry.contentRect
      if (Math.abs(w - width) < 1 && Math.abs(h - height) < 1) return
      width = w; height = h
      queue()
    })
    sized.observe(leaf)
    leaf.addEventListener('leaf:lines', queue)
    window.addEventListener('nijimi:leaf-tuning', queue)
    queue()
    return () => {
      window.clearTimeout(timer)
      sized.disconnect()
      leaf.removeEventListener('leaf:lines', queue)
      window.removeEventListener('nijimi:leaf-tuning', queue)
      ctx?.revert()
    }
  }, [ref])
}
