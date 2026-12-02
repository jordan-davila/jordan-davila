'use client'

import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { InkStage } from '@/components/ink/InkStage'
import { KanjiNumber } from '@/components/jp/KanjiNumber'
import { scrollToY, setScrollResolver, SCROLL_TUNING } from '@/lib/scroll'
import { SIDEWAYS_QUERY, prefersReducedMotion } from '@/lib/sideways'

gsap.registerPlugin(useGSAP, ScrollTrigger)

type Mode = 'sideways' | 'stacked'

type Props = {
  total: number
  names: string[]
  ticks: number[]
  under: ReactNode
  over: ReactNode
}

const FIELDS = 'input, textarea, select, button, [contenteditable], dialog[open] *'

/** The sheet's mechanics: the sticky sideways run, scrubbed entrances, keyboard and anchors, progress. */
export function SheetRun({ total, names, ticks, under, over }: Props) {
  const run = useRef<HTMLDivElement>(null)
  const [mode, setMode] = useState<Mode | null>(null)

  useEffect(() => {
    const query = window.matchMedia(SIDEWAYS_QUERY)
    const main = document.getElementById('main')
    const apply = () => {
      const next: Mode = query.matches ? 'sideways' : 'stacked'
      document.documentElement.dataset.sheet = next
      main?.toggleAttribute('data-koi-space', next === 'stacked')
      setMode(next)
    }
    const first = window.requestAnimationFrame(apply)
    query.addEventListener('change', apply)
    return () => {
      window.cancelAnimationFrame(first)
      query.removeEventListener('change', apply)
      delete document.documentElement.dataset.sheet
      main?.setAttribute('data-koi-space', '')
    }
  }, [])

  useGSAP(
    () => {
      const root = run.current
      if (!root || !mode) return
      const reduced = prefersReducedMotion()
      const sheet = root.querySelector<HTMLElement>('[data-sheet]')
      const overTrack = root.querySelector<HTMLElement>('[data-sheet-over]')
      if (!sheet || !overTrack) return
      if (mode === 'stacked') return

      const tracks = gsap.utils.toArray<HTMLElement>('[data-sheet-track]', root)
      const panels = gsap.utils.toArray<HTMLElement>('[data-panel]', root)
      const current = root.querySelector<HTMLElement>('[data-sheet-current]')
      const name = root.querySelector<HTMLElement>('[data-sheet-name]')
      const line = root.querySelector<HTMLElement>('[data-sheet-line]')
      const dot = root.querySelector<HTMLElement>('[data-sheet-dot]')
      let travel = 0
      let starts: number[] = []
      let shown = -1

      const ticks = gsap.utils.toArray<HTMLElement>('[data-sheet-tick]', root)
      const measure = () => {
        travel = Math.max(0, overTrack.scrollWidth - sheet.clientWidth)
        starts = panels.map((panel) => panel.offsetLeft)
        root.style.setProperty('--sheet-travel', `${travel}px`)
        // The panels' widths follow the home gaps, so the ticks are placed from the panels as laid out.
        if (travel > 0) ticks.forEach((tick, i) => { tick.style.left = `${Math.min(1, (starts[i + 1] ?? travel) / travel) * 100}%` })
      }
      const progress = (p: number) => {
        if (dot && line) { if (!reduced && SCROLL_TUNING.dotSmoothing > 0) gsap.to(dot, { x: p * line.offsetWidth, duration: SCROLL_TUNING.dotSmoothing, overwrite: true }); else gsap.set(dot, { x: p * line.offsetWidth }) }
        const centre = p * travel + sheet.clientWidth / 2
        let index = 0
        for (let i = 0; i < starts.length; i++) if (centre >= starts[i]) index = i
        if (index === shown) return
        shown = index
        if (current) for (const child of current.children) (child as HTMLElement).hidden = Number((child as HTMLElement).dataset.number) !== index + 1
        if (name) name.textContent = names[index]
      }

      // A plate that rests right of the stage's window when its panel is home gets a window that ends where it rests.
      const settle = () => {
        const width = sheet.clientWidth
        for (const cell of root.querySelectorAll<HTMLElement>('[data-panel], .sheet__cell')) {
          const left = cell.getBoundingClientRect().left
          for (const plate of cell.querySelectorAll<HTMLElement>('[data-ink-plate][data-ink-reveal="enter"]')) {
            if (plate.dataset.inkWindow && plate.dataset.inkSettled === undefined) continue
            const share = (plate.getBoundingClientRect().left - left) / width
            if (share > 0.4 && share < 1) {
              plate.dataset.inkSettled = ''
              plate.dataset.inkWindow = `${Math.max(SCROLL_TUNING.entranceFrom, share + SCROLL_TUNING.entranceLead).toFixed(3)} ${Math.min(SCROLL_TUNING.entranceTo, share + SCROLL_TUNING.entranceTail).toFixed(3)}`
            } else if (plate.dataset.inkSettled !== undefined) {
              delete plate.dataset.inkSettled
              delete plate.dataset.inkWindow
            }
          }
        }
      }

      measure()
      settle()
      ScrollTrigger.addEventListener('refreshInit', measure)
      ScrollTrigger.addEventListener('refresh', settle)

      const move = gsap.to(tracks, {
        x: () => -travel,
        ease: 'none',
        scrollTrigger: {
          trigger: root,
          start: 'top top',
          end: () => `+=${travel}`,
          scrub: reduced ? true : SCROLL_TUNING.smoothing || true,
          invalidateOnRefresh: true,
          onUpdate: (self) => progress(self.progress),
          onRefresh: (self) => progress(self.progress),
        },
      })
      const trigger = move.scrollTrigger as ScrollTrigger & { scrubDuration(value: number): void }
      const retune = () => { trigger.scrubDuration(reduced ? 0 : SCROLL_TUNING.smoothing); settle(); progress(trigger.progress) }
      window.addEventListener('nijimi:scroll-tuning', retune)

      const offsetOf = (el: HTMLElement) => el.getBoundingClientRect().left - overTrack.getBoundingClientRect().left
      const centred = (el: HTMLElement) => {
        const width = sheet.clientWidth
        const box = el.getBoundingClientRect()
        return gsap.utils.clamp(0, travel, offsetOf(el) + Math.min(box.width, width * 0.5) / 2 - width / 2)
      }
      setScrollResolver((target) => {
        if (!overTrack.contains(target)) return null
        const atPanel = target.matches('[data-panel]')
        return trigger.start + (atPanel ? gsap.utils.clamp(0, travel, offsetOf(target)) : centred(target))
      })

      const onFocus = (event: FocusEvent) => {
        const el = event.target as HTMLElement
        if (!overTrack.contains(el) || el.matches('[data-panel]') || !el.matches(':focus-visible')) return
        const box = el.getBoundingClientRect()
        const width = sheet.clientWidth
        const edge = width * 0.1
        if (box.left >= edge && box.right <= width - edge) return
        scrollToY(trigger.start + centred(el), reduced)
      }
      const onKey = (event: KeyboardEvent) => {
        if (event.defaultPrevented || event.altKey || event.metaKey || event.ctrlKey) return
        const target = event.target as HTMLElement
        if (target.closest?.(FIELDS)) return
        const page = sheet.clientWidth * SCROLL_TUNING.pageStep
        const steps: Record<string, number> = {
          PageDown: page,
          PageUp: -page,
          ' ': event.shiftKey ? -page : page,
          ArrowRight: sheet.clientWidth * SCROLL_TUNING.keyboardStep,
          ArrowLeft: -sheet.clientWidth * SCROLL_TUNING.keyboardStep,
        }
        const step = steps[event.key]
        if (!step) return
        if (event.key === ' ' && target.closest?.('a, summary')) return
        const y = window.scrollY
        const inside = y >= trigger.start - 1 && y <= trigger.end + 1
        const leaving = (step > 0 && y >= trigger.end - 1) || (step < 0 && y <= trigger.start + 1)
        if (!inside || leaving) return
        event.preventDefault()
        scrollToY(gsap.utils.clamp(trigger.start, trigger.end, y + step), reduced)
      }
      root.addEventListener('focusin', onFocus)
      window.addEventListener('keydown', onKey)

      return () => {
        window.removeEventListener('nijimi:scroll-tuning', retune)
        if (dot) gsap.killTweensOf(dot)
        ScrollTrigger.removeEventListener('refreshInit', measure)
        ScrollTrigger.removeEventListener('refresh', settle)
        setScrollResolver(null)
        root.removeEventListener('focusin', onFocus)
        window.removeEventListener('keydown', onKey)
        root.style.removeProperty('--sheet-travel')
      }
    },
    { dependencies: [mode], scope: run, revertOnUpdate: true },
  )

  return (
    <div ref={run} className="sheet-run" style={{ '--sheet-total': total } as CSSProperties}>
      <div className="sheet" data-sheet="">
        <div className="sheet__track sheet__track--under" data-sheet-track="" aria-hidden="true">
          {under}
        </div>
        {mode ? (
          <InkStage key={mode} mode={mode === 'sideways' ? 'contained' : 'fixed'} className="sheet__koi" />
        ) : null}
        <div
          className="sheet__track sheet__track--over"
          data-sheet-track=""
          data-sheet-over=""
          data-koi-space={mode === 'sideways' ? '' : undefined}
        >
          {over}
        </div>
        <div className="sheet-progress" data-tone-watch="" data-no-feed="" aria-hidden="true">
          <span className="sheet-progress__count">
            <span data-sheet-current="">{names.map((_, i) => <span key={i} data-number={i + 1} hidden={i !== 0}><KanjiNumber value={i + 1} cell={16} spoken={false} /></span>)}</span>
            <span className="sheet-progress__slash" />
            <span className="sheet-progress__total"><KanjiNumber value={names.length} cell={16} spoken={false} /></span>
          </span>
          <span className="sheet-progress__line" data-sheet-line="">
            {ticks.map((at, i) => (
              <span key={i} className="sheet-progress__tick" data-sheet-tick="" style={{ left: `${at * 100}%` }} />
            ))}
            <span className="sheet-progress__dot" data-sheet-dot="" />
          </span>
          <span className="sheet-progress__name label" data-sheet-name="">
            {names[0]}
          </span>
        </div>
      </div>
    </div>
  )
}
