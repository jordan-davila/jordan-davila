'use client'

import { useEffect, useRef } from 'react'
import { InkPlate } from '@/components/ink/InkPlate'
import { preload, PRELOAD_TUNING } from '@/lib/ink/preload'
import { isStill } from '@/lib/motion'
import { FIRST_INK_SCRIPT } from './boot'
import { findPlace, widest } from './place'

declare global {
  interface Window { __preloader?: { t: number; shown: number; phase: string; stopped: string; go(): void; marks: Record<string, number> } }
}

// Any of these is the visitor starting to use the page: the opening is over. They are only listened to, never taken.
const INPUT = ['wheel', 'touchstart', 'pointerdown', 'keydown', 'focusin'] as const
const COPIED = ['inkPlate', 'inkKind', 'inkSrc', 'inkArrival', 'inkSize'] as const

/** The page's own character: its title plate, or a project's number plate, upright and in full ink. */
function homeOf(): HTMLElement | null {
  const found = document.querySelectorAll<HTMLElement>('#main [data-ink-plate^="title-"], #main [data-ink-plate^="num-"]')
  for (const el of found) if (el.dataset.inkTone === 'ink' && !el.dataset.inkFlip && !el.dataset.inkRotate && el.dataset.inkLayer !== 'under') return el
  return null
}

// The drawn character inside its box: a page may give its plate a box of another shape, and the ink is fitted into it.
const inkOf = (el: HTMLElement, w: number, h: number) => { const r = el.getBoundingClientRect(), k = Math.min(r.width / w, r.height / h); return { x: r.left + (r.width - w * k) / 2, y: r.top + (r.height - h * k) / 2, w: w * k, box: r } }
// The brush: slow off the paper, quick through the middle, slow into the dry tail.
const brush = (t: number): number => { const x = Math.min(1, Math.max(0, t)); return x * 0.3 + x * x * (3 - 2 * x) * 0.7 }
const drying = (t: number): string => (1 - (1 - Math.min(1, t)) ** 2).toFixed(4)

/** The opening: the page's own character is written large on the empty paper of the first screen, a seal is pressed, and the character travels to its place while the page's paintings write themselves in. The words are there and usable the whole time, and any input ends it. The ink is drawn by the stage; this holds the timing and the hand-off. */
export function Preloader() {
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const html = document.documentElement, el = root.current
    if (!el || html.dataset.preload !== 'run') return
    const T = PRELOAD_TUNING, home = homeOf(), box = el.querySelector<HTMLElement>('.preloader__glyph'), plate = box?.firstElementChild as HTMLElement | null
    const seal = el.querySelector<HTMLElement>('.preloader__seal'), sealPlate = seal?.firstElementChild as HTMLElement | null
    const [w, h] = (home?.dataset.inkSize ?? '1 1').split(' ').map(Number)
    const place = home && !isStill() && html.dataset.ink !== 'off' && window.scrollY < 24 && location.hash.length < 2 ? findPlace(h / w) : null
    if (!home || !box || !plate || !seal || !sealPlate || !place) { html.removeAttribute('data-preload'); return }

    // The stage reads only the box's data attributes. One file serves the writing, the travel and the place it lands on.
    for (const key of COPIED) plate.dataset[key] = home.dataset[key] ?? ''
    plate.dataset.inkNeed = String(Math.max(inkOf(home, w, h).w, widest(h / w)))
    plate.style.aspectRatio = `${w} / ${h}`
    Object.assign(box.style, { left: `${place.x}px`, top: `${place.y}px`, width: `${place.w}px` })
    Object.assign(seal.style, { left: `${place.x - place.gap - place.seal}px`, top: `${place.y + place.w * h / w + place.w * 0.06}px`, width: `${place.seal}px` })

    const api = window.__preloader = { t: 0, shown: 0, phase: 'load', stopped: '', go() {}, marks: {} as Record<string, number> }
    const mark = (name: string): void => { if (!(name in api.marks)) api.marks[name] = Math.round(performance.now()) }
    // Review: ?prestop=30,70,seal,travel,hero,t2.4 holds the frame at each moment in turn (a percentage of the brush, a name, or t and seconds on the opening's clock) until `__preloader.go()`.
    const stops = (new URLSearchParams(location.search).get('prestop') ?? '').split(',').filter(Boolean), held = stops.length > 0
    let paused: Animation[] = []
    const stopAt = (name: string): void => { if (stops[0] !== name || !window.__koi) return; stops.shift(); api.stopped = name; window.__koi.rate = 0; paused = document.getAnimations().filter((a) => a.playState === 'running'); for (const a of paused) a.pause() }
    api.go = () => { api.stopped = ''; if (window.__koi) window.__koi.rate = 1; for (const a of paused) a.play(); paused = [] }

    mark('start')
    preload.phase = 'load'; preload.hold = true; preload.mark = plate; preload.ready = false
    let raf = 0, last = 0, t = -1, after = 0, travels = false, soak = 0, painted = 0, over = false, landed = false

    const end = (): void => {
      if (over) return
      over = true
      if (!held) window.cancelAnimationFrame(raf)
      for (const type of INPUT) window.removeEventListener(type, cut, true)
      html.removeAttribute('data-preload')
      preload.phase = 'off'; preload.hold = false; preload.mark = null
      if (!landed) preload.blank.delete(home)
      api.phase = 'off'; mark('end')
    }
    // The character is in its place: the page's own plate takes over whole in the same frame and the travelling one goes.
    const land = (): void => {
      if (landed) return
      landed = true; mark('landed')
      preload.blank.delete(home); preload.whole.add(home)
      box.style.display = 'none'
    }
    const release = (cutShort: boolean): void => {
      if (api.phase === 'release') return
      api.phase = 'release'; mark('release')
      soak = cutShort ? T.cut : T.soak
      const from = inkOf(box, w, h), to = inkOf(home, w, h), b = to.box
      // A place that bleeds a little off the edge (the home's character does) is still a place; one mostly off screen is not.
      const seen = Math.max(0, Math.min(b.right, window.innerWidth) - Math.max(b.left, 0)) * Math.max(0, Math.min(b.bottom, window.innerHeight) - Math.max(b.top, 0))
      travels = !cutShort && to.w >= 8 && from.w >= 8 && seen >= b.width * b.height * 0.8
      if (travels) {
        const k = to.w / from.w
        preload.blank.add(home)
        // Scaled about the box's corner: where the drawn character's corner ends up is its place.
        box.style.transformOrigin = '0 0'
        box.style.transition = `transform ${T.travel}s cubic-bezier(0.62, 0, 0.18, 1)`
        box.style.transform = `translate(${to.x - from.box.left - (from.x - from.box.left) * k}px, ${to.y - from.box.top - (from.y - from.box.top) * k}px) scale(${k})`
      }
      preload.phase = 'release'; preload.hold = false
      html.dataset.preload = 'release'
    }
    // The visitor acts: what is written soaks away at once, wherever it is, and the page's own ink takes over. The event goes on to what it was meant for.
    const cut = (): void => {
      if (held || over) return
      mark('cut')
      if (t < 0) { end(); return }
      if (api.phase !== 'release') { release(true); return }
      if (travels && after > T.travel * 0.8) { land(); end(); return }
      if (travels) { travels = false; after = 0; soak = T.cut; preload.blank.delete(home) }
    }

    const tick = (now: number): void => {
      raf = window.requestAnimationFrame(tick)
      const dt = (last ? Math.min(0.1, (now - last) / 1000) : 0) * (window.__koi?.rate ?? 1)
      last = now
      if (over) { after += dt; if (after > 1.25) stopAt('hero'); return }
      // No stage (WebGL off, or its file did not arrive), or motion was paused meanwhile: the page is complete without the ritual.
      if (html.dataset.ink === 'off' || isStill()) { end(); return }
      if (!held && Math.abs(window.scrollY) > 24) cut()
      if (t < 0) {
        painted ||= performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? 0
        if (preload.ready) { t = 0; mark('ready') }
        else if (!held && painted && now - painted > T.wait * 1000) { mark('late'); end() }
        return
      }
      t += dt; api.t = t
      if (stops[0]?.startsWith('t') && t >= Number(stops[0].slice(1))) stopAt(stops[0])
      if (api.phase !== 'release') {
        const shown = api.shown = brush(t / T.draw), pressed = t - T.draw - T.sealAt
        plate.dataset.inkProgress = shown.toFixed(4)
        if (stops.length && Number(stops[0]) > 0 && shown * 100 >= Number(stops[0])) stopAt(stops[0])
        if (pressed >= 0) { mark('seal'); seal.dataset.pressed = ''; sealPlate.dataset.inkProgress = Math.min(1, pressed / T.seal).toFixed(4) }
        if (pressed >= T.seal) stopAt('seal')
        if (pressed >= Math.max(T.travelAt, held ? T.seal + 0.02 : 0)) release(false)
        return
      }
      after += dt
      if (sealPlate.dataset.inkProgress) { const k = pressedAt(); if (k < 1) sealPlate.dataset.inkProgress = k.toFixed(4) }
      sealPlate.dataset.inkSoak = drying(after / soak)
      if (!travels) plate.dataset.inkSoak = drying(after / soak)
      if (after > T.travel * 0.4) stopAt('travel')
      if (travels && after >= T.travel) land()
      if (after >= Math.max(soak, travels ? T.travel : 0)) { after = 0; end() }
    }
    const pressedAt = (): number => Math.min(1, Math.max(0, (t - T.draw - T.sealAt) / T.seal))
    for (const type of INPUT) window.addEventListener(type, cut, { capture: true, passive: true })
    raf = window.requestAnimationFrame(tick)

    return () => {
      window.cancelAnimationFrame(raf)
      for (const type of INPUT) window.removeEventListener(type, cut, true)
      if (api.phase === 'release') end()
    }
  }, [])

  return (
    <div ref={root} className="preloader" data-no-feed="" aria-hidden="true">
      <span className="preloader__glyph" data-ink-preload=""><span className="ink-plate" data-ink-layer="over" data-ink-reveal="manual" data-ink-progress="0" data-ink-fit="contain" data-ink-tone="ink" /></span>
      <span className="preloader__seal" data-ink-preload=""><InkPlate plate="stamp-seal" tone="vermilion" reveal="manual" progress={0} /></span>
      <div hidden dangerouslySetInnerHTML={{ __html: `<script>${FIRST_INK_SCRIPT}</script>` }} />
    </div>
  )
}
