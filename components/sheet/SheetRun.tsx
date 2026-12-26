'use client'

import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { InkStage } from '@/components/ink/InkStage'
import { KanjiNumber } from '@/components/jp/KanjiNumber'
import { isStill, onMotion } from '@/lib/motion'
import { getLenis, scrollEase, scrollToY, setScrollResolver, SCROLL_TUNING } from '@/lib/scroll'
import { createScrub } from '@/lib/scrub'
import { SIDEWAYS_QUERY } from '@/lib/sideways'

gsap.registerPlugin(useGSAP)

type Mode = 'sideways' | 'stacked'

type Props = {
  total: number
  names: string[]
  ticks: number[]
  under: ReactNode
  over: ReactNode
}

const FIELDS = 'input, textarea, select, [contenteditable], dialog[open] *'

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
      let still = isStill()
      const sheet = root.querySelector<HTMLElement>('[data-sheet]')
      const overTrack = root.querySelector<HTMLElement>('[data-sheet-over]')
      if (!sheet || !overTrack) return
      if (mode === 'stacked') return

      const tracks = gsap.utils.toArray<HTMLElement>('[data-sheet-track]', root)
      const panels = gsap.utils.toArray<HTMLElement>('[data-panel]', root)
      const current = root.querySelector<HTMLElement>('[data-sheet-current]')
      const name = root.querySelector<HTMLElement>('[data-sheet-name]')
      const cue = root.querySelector<HTMLElement>('[data-sheet-cue]')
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
        if (dot && line) { if (!still && SCROLL_TUNING.dotSmoothing > 0) gsap.to(dot, { x: p * line.offsetWidth, duration: SCROLL_TUNING.dotSmoothing, overwrite: true }); else gsap.set(dot, { x: p * line.offsetWidth }) }
        const centre = p * travel + sheet.clientWidth / 2
        let index = 0
        for (let i = 0; i < starts.length; i++) if (centre >= starts[i]) index = i
        // The first scroll swaps the cue for the panel's name, for good.
        if (cue && name && !cue.hidden && p * travel > 24) { cue.hidden = true; name.hidden = false }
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

      const trigger = createScrub(root, {
        watch: [overTrack, sheet],
        measure() { measure(); return travel },
        move(distance, p) { for (const track of tracks) track.style.transform = `translate3d(${-distance}px, 0, 0)`; progress(p) },
        settled: settle,
      })
      const retune = () => { settle(); progress(trigger.progress) }
      window.addEventListener('nijimi:scroll-tuning', retune)
      const offMotion = onMotion((now) => { still = now; retune() })

      const offsetOf = (el: HTMLElement) => el.getBoundingClientRect().left - overTrack.getBoundingClientRect().left
      const centred = (el: HTMLElement) => {
        const width = sheet.clientWidth
        const box = el.getBoundingClientRect()
        return gsap.utils.clamp(0, travel, offsetOf(el) + Math.min(box.width, width * 0.5) / 2 - width / 2)
      }
      // A panel lands with its first content on the gutter, where the progress label starts.
      const landing = (panel: HTMLElement) => {
        const gutter = root.querySelector<HTMLElement>('.sheet-progress')?.offsetLeft ?? 0
        return gsap.utils.clamp(0, travel, offsetOf(panel) + (Number(panel.dataset.lead ?? 0) * sheet.clientWidth) / 1440 - gutter)
      }
      setScrollResolver((target) => {
        if (!overTrack.contains(target)) return null
        return trigger.start + (target.matches('[data-panel]') ? landing(target) : centred(target))
      })

      const onFocus = (event: FocusEvent) => {
        const el = event.target as HTMLElement
        if (!overTrack.contains(el) || el.matches('[data-panel]') || !el.matches(':focus-visible')) return
        const box = el.getBoundingClientRect()
        const width = sheet.clientWidth
        const edge = width * 0.1
        if (box.left >= edge && box.right <= width - edge) return
        scrollToY(trigger.start + centred(el), still)
      }
      const inside = (y: number) => y >= trigger.start - 1 && y <= trigger.end + 1
      const leaving = (step: number, y: number) => (step > 0 && y >= trigger.end - 1) || (step < 0 && y <= trigger.start + 1)
      // Where the page is going, so a held key or a run of swipes adds up.
      const heading = () => getLenis()?.targetScroll ?? window.scrollY
      const onKey = (event: KeyboardEvent) => {
        if (event.defaultPrevented || event.altKey || event.metaKey || event.ctrlKey) return
        const target = event.target as HTMLElement
        if (target.closest?.(FIELDS)) return
        if (event.key === ' ' && target.closest?.('a, button, summary')) return
        const y = heading()
        if (!inside(window.scrollY)) return
        if (event.key === 'Home' || event.key === 'End') {
          event.preventDefault()
          scrollToY(event.key === 'Home' ? trigger.start : trigger.end, true)
          return
        }
        const page = sheet.clientWidth * SCROLL_TUNING.pageStep, arrow = sheet.clientWidth * SCROLL_TUNING.keyboardStep
        const step = { PageDown: page, PageUp: -page, ' ': event.shiftKey ? -page : page, ArrowRight: arrow, ArrowDown: arrow, ArrowLeft: -arrow, ArrowUp: -arrow }[event.key]
        if (!step || leaving(step, y)) return
        event.preventDefault()
        scrollToY(gsap.utils.clamp(trigger.start, trigger.end, y + step), still)
      }
      // A sideways swipe moves the sheet the way it points. The other wheel events are the page's own.
      const onWheel = (event: WheelEvent) => {
        if (event.defaultPrevented || event.ctrlKey || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return
        if ((event.target as Element).closest?.('dialog[open]')) return
        const y = heading(), step = event.deltaX * (event.deltaMode === 1 ? 16 : 1) * SCROLL_TUNING.wheel
        if (!inside(window.scrollY) || leaving(step, y)) return
        event.preventDefault()
        event.stopPropagation()
        const to = gsap.utils.clamp(trigger.start, trigger.end, y + step), lenis = getLenis()
        if (lenis && SCROLL_TUNING.smoothWheel) lenis.scrollTo(to, { programmatic: false, duration: SCROLL_TUNING.duration, easing: scrollEase })
        else window.scrollTo(0, to)
      }
      root.addEventListener('focusin', onFocus)
      window.addEventListener('keydown', onKey)
      root.addEventListener('wheel', onWheel, { passive: false })

      return () => {
        window.removeEventListener('nijimi:scroll-tuning', retune)
        if (dot) gsap.killTweensOf(dot)
        trigger.stop()
        for (const track of tracks) track.style.transform = ''
        setScrollResolver(null)
        root.removeEventListener('focusin', onFocus)
        window.removeEventListener('keydown', onKey)
        root.removeEventListener('wheel', onWheel)
        offMotion()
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
          <span className="sheet-progress__count" data-tone-watch="">
            <span data-sheet-current="">{names.map((_, i) => <span key={i} data-number={i + 1} hidden={i !== 0}><KanjiNumber value={i + 1} cell={16} spoken={false} /></span>)}</span>
            <span className="sheet-progress__slash" data-over-ink="" />
            <span className="sheet-progress__total"><KanjiNumber value={names.length} cell={16} spoken={false} /></span>
          </span>
          <span className="sheet-progress__line" data-sheet-line="">
            <span className="sheet-progress__rule" data-over-ink="" />
            {ticks.map((at, i) => (
              <span key={i} className="sheet-progress__tick" data-sheet-tick="" style={{ left: `${at * 100}%` }} />
            ))}
            <span className="sheet-progress__dot" data-sheet-dot="" />
          </span>
          <span className="sheet-progress__cue" data-sheet-cue="">
            <span className="label" data-over-ink="">Scroll</span>
            <svg className="sheet-progress__arrow" viewBox="0 0 44 10"><path d="M0 5h43M38.5 1l4.5 4-4.5 4" vectorEffect="non-scaling-stroke" /></svg>
          </span>
          <span className="sheet-progress__name label" data-sheet-name="" data-over-ink="" hidden>
            {names[0]}
          </span>
        </div>
      </div>
    </div>
  )
}
