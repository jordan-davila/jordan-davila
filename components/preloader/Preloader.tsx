'use client'

import { useEffect, useRef } from 'react'
import { InkPlate } from '@/components/ink/InkPlate'
import { person } from '@/content/person'
import { PLATES, plateUrl } from '@/lib/ink/manifest'
import { preload, PRELOAD_TUNING, STROKE_TUNING } from '@/lib/ink/preload'
import { isStill } from '@/lib/motion'
import { FIRST_INK_SCRIPT } from './boot'

declare global {
  interface Window { __preloader?: { t: number; shown: number; real: number; phase: string; stopped: string; variant: string; go(): void; marks: Record<string, number> } }
}

const WHEEL_KEYS = new Set(['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'PageDown', 'PageUp', 'Home', 'End', ' ', 'Spacebar'])
const FALLBACK = 'title-koi'

/** The page's own character: its title plate, or a project's number plate, upright and in full ink. */
function homeOf(): HTMLElement | null {
  const found = document.querySelectorAll<HTMLElement>('#main [data-ink-plate^="title-"], #main [data-ink-plate^="num-"]')
  for (const el of found) if (el.dataset.inkTone === 'ink' && !el.dataset.inkFlip && !el.dataset.inkRotate && el.dataset.inkLayer !== 'under') return el
  return null
}

// The drawn character inside its box: a page may give its plate a box of another shape, and the ink is fitted into it.
const inkOf = (el: HTMLElement, w: number, h: number) => { const r = el.getBoundingClientRect(), k = Math.min(r.width / w, r.height / h); return { x: r.left + (r.width - w * k) / 2, y: r.top + (r.height - h * k) / 2, w: w * k, box: r } }

/** The preloader, in two designs. `stroke`: the page's own character is written large as the page loads, a seal is pressed beside it, and the character travels to its place as the page arrives. `enso`: a dot lands, an ensō is brushed round it as the page loads, the koi eats the dot and the page arrives. The page under it is hidden and still until then. */
export function Preloader() {
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = root.current
    const lines = () => {
      for (const [name, on] of [['name', PRELOAD_TUNING.name], ['label', PRELOAD_TUNING.label]] as const) for (const line of el?.querySelectorAll<HTMLElement>(`.preloader__${name}`) ?? []) line.style.display = on ? '' : 'none'
    }
    lines()
    window.addEventListener('nijimi:preload-tuning', lines)
    return () => window.removeEventListener('nijimi:preload-tuning', lines)
  }, [])

  useEffect(() => {
    const html = document.documentElement, el = root.current
    if (!el || html.dataset.preload !== 'run') return
    const T = PRELOAD_TUNING, S = STROKE_TUNING
    const stroke = html.dataset.preloadVariant === 'stroke'
    const sheet = el.querySelector<HTMLElement>(stroke ? '.preloader__sheet--stroke' : '.preloader__sheet--enso')
    const box = sheet?.querySelector<HTMLElement>('.preloader__mark'), plate = box?.firstElementChild as HTMLElement | null
    const seal = sheet?.querySelector<HTMLElement>('.preloader__seal'), sealPlate = seal?.firstElementChild as HTMLElement | null
    const count = sheet?.querySelector<HTMLElement>('.preloader__count'), status = el.querySelector<HTMLElement>('[role="status"]')
    if (!sheet || !box || !plate) { html.removeAttribute('data-preload'); return }
    // The stroke writes the page's own character: found now, while the page under the sheet is laid out but hidden.
    const home = stroke ? homeOf() : null, entry = PLATES[home?.dataset.inkPlate ?? FALLBACK]
    if (stroke && entry) {
      // The stage reads only the box's data attributes, the sheet's `--tall` sizes the column. One file serves the writing, the travel and the place it lands on.
      plate.style.aspectRatio = `${entry.w} / ${entry.h}`
      sheet.style.setProperty('--tall', String(entry.h / entry.w))
      Object.assign(plate.dataset, { inkKind: entry.kind, inkSrc: plateUrl(entry.ink) ?? '', inkArrival: plateUrl(entry.arrival) ?? '', inkSize: `${entry.w} ${entry.h}`, inkPlate: home?.dataset.inkPlate ?? FALLBACK, inkNeed: String(Math.max(box.offsetWidth, home ? inkOf(home, entry.w, entry.h).w : 0)) })
    }

    const api = window.__preloader = { t: 0, shown: 0, real: 0, phase: 'load', stopped: '', variant: stroke ? 'stroke' : 'enso', go() {}, marks: {} as Record<string, number> }
    const mark = (name: string): void => { if (!(name in api.marks)) api.marks[name] = Math.round(performance.now()) }
    // Review: ?prestop=30,70,seal,travel,t2.4 (the stroke) or dot,30,70,koi,bite,hero,t2.4 (the ensō) holds the frame at each moment in turn (a name, a percentage of the brush, or t and seconds on the preloader's clock) until `__preloader.go()`.
    const stops = (new URLSearchParams(location.search).get('prestop') ?? '').split(',').filter(Boolean), held = stops.length > 0
    let paused: Animation[] = []
    const stopAt = (name: string): void => { if (stops[0] !== name || !window.__koi) return; stops.shift(); api.stopped = name; window.__koi.rate = 0; paused = document.getAnimations().filter((a) => a.playState === 'running'); for (const a of paused) a.pause() }
    api.go = () => { api.stopped = ''; if (window.__koi) window.__koi.rate = 1; for (const a of paused) a.play(); paused = [] }

    mark('start')
    preload.phase = 'load'; preload.hold = true; preload.mark = plate; preload.dot = null; preload.stage.frames = 0
    document.body.setAttribute('aria-busy', 'true')
    // The page under the preloader is hidden, so it takes no focus. It takes no scroll either until it is released.
    const stop = (event: Event): void => { if (!(event instanceof KeyboardEvent) || WHEEL_KEYS.has(event.key)) { event.preventDefault(); event.stopPropagation() } }
    const locks: [string, AddEventListenerOptions][] = [['wheel', { capture: true, passive: false }], ['touchmove', { capture: true, passive: false }], ['keydown', { capture: true }]]
    for (const [type, options] of locks) window.addEventListener(type, stop, options)
    let fontsIn = false
    void document.fonts.ready.then(() => { fontsIn = true })

    // On a slow connection the number has already followed the scripts (`boot.ts`): it goes on from there.
    const mounted = performance.now(), counted = Number(count?.textContent) || 0
    let raf = 0, last = 0, t = 0, shown = 0, painted = 0, touched = -1, done = false, launched = -1, wrote = -1, pressed = -1
    let released = false, after = 0, travels = false, landed = false, timer = 0, ended = false

    const end = (): void => {
      if (ended) return
      ended = true
      if (!held) window.cancelAnimationFrame(raf)
      html.removeAttribute('data-preload')
      preload.phase = 'off'; preload.hold = false; preload.mark = null; preload.dot = null; preload.onBite = null
      if (home && !landed) preload.blank.delete(home)
      api.phase = 'off'; mark('end')
    }
    // The character is in its place: the page's own plate takes over whole in the same frame and the travelling one goes.
    const land = (): void => {
      if (landed || !home) return
      landed = true; mark('landed')
      preload.blank.delete(home); preload.whole.add(home)
      box.style.display = 'none'
    }
    // Where the character lives on the page, when it can travel there. A place that bleeds a little off the edge (the home's character does) is still a place; one mostly off screen is not.
    const travel = (): void => {
      if (!home || !entry || preload.stage.frames === 0 || !preload.stage.mark || shown < 1) return
      const from = inkOf(box, entry.w, entry.h), to = inkOf(home, entry.w, entry.h), b = to.box
      const seen = Math.max(0, Math.min(b.right, window.innerWidth) - Math.max(b.left, 0)) * Math.max(0, Math.min(b.bottom, window.innerHeight) - Math.max(b.top, 0))
      if (to.w < 8 || from.w < 8 || seen < b.width * b.height * 0.8) return
      travels = true
      const k = to.w / from.w
      preload.blank.add(home)
      // Scaled about the box's corner: where the drawn character's corner ends up is its place.
      box.style.transformOrigin = '0 0'
      box.style.transition = `transform ${S.travel}s cubic-bezier(0.62, 0, 0.18, 1)`
      box.style.transform = `translate(${to.x - from.box.left - (from.x - from.box.left) * k}px, ${to.y - from.box.top - (from.y - from.box.top) * k}px) scale(${k})`
      mark('travel')
    }
    const release = (): void => {
      if (released) return
      released = true; api.phase = 'release'; mark('release')
      if (stroke) travel()
      preload.phase = 'release'; preload.hold = false; preload.onBite = null
      html.dataset.preload = 'release'
      document.body.removeAttribute('aria-busy')
      if (status) status.textContent = ''
      for (const [type, options] of locks) window.removeEventListener(type, stop, options)
      timer = window.setTimeout(end, (stroke ? (travels ? S.travel : S.soak) + S.out : T.out) * 1000)
    }
    preload.onBite = stroke ? null : () => { mark('bite'); release() }

    const drying = (k: number): string => (1 - (1 - Math.min(1, k)) ** 2).toFixed(4)
    const tick = (now: number): void => {
      raf = window.requestAnimationFrame(tick)
      let dt = (last ? Math.min(0.1, (now - last) / 1000) : 0) * (window.__koi?.rate ?? 1)
      last = now
      if (released) {
        // The ensō, or a character that cannot travel, soaks away into the paper; the seal always does.
        after += dt
        if (!travels) plate.dataset.inkSoak = drying(after / (stroke ? S.soak : T.soak))
        if (sealPlate) sealPlate.dataset.inkSoak = drying(after / S.soak)
        if (travels && after >= S.travel) land()
        if (!stroke && after > T.soak * 0.22) stopAt('bite')
        if (stroke && after > S.travel * 0.4) stopAt('travel')
        if (after > 1.25) stopAt('hero')
        if (stops[0]?.startsWith('t') && t + after >= Number(stops[0].slice(1))) stopAt(stops[0])
        return
      }
      // No stage (WebGL off, or its file is still not in), or motion paused meanwhile: the page is there without the ritual.
      painted ||= performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? 0
      const stage = preload.stage, waited = (now - (painted || mounted)) / 1000, late = !held && waited > T.wait
      if (html.dataset.ink === 'off' || isStill() || late && stage.frames === 0) { mark('plain'); release(); return }
      if (stage.frames === 0) return
      mark('stage')
      if (late) dt *= T.hurry
      t += dt
      if (!stroke && !preload.dot && t >= T.dotAt) { const r = box.getBoundingClientRect(); preload.dot = { x: r.left + r.width / 2, y: r.top + r.height / 2, born: performance.now() }; mark('dot') }

      // Real progress: fonts, the koi's textures, and the files of the plates on the first screen.
      const fonts = fontsIn && document.fonts.status === 'loaded' ? 1 : 0, plates = stage.total ? stage.ready / stage.total : t > 0.5 ? 1 : 0
      const real = late || t >= T.cap ? 1 : 0.15 * fonts + 0.25 * (stage.koi ? 1 : 0) + 0.6 * plates
      if (real >= 0.999 && !done) { done = true; mark('loaded') }
      // The brush: it touches down as soon as its own plate is in (the ensō once its dot has landed, the stroke once the two lines have shown), follows the real progress, and takes its time over the whole stroke (slow off the paper, quick through the middle, slow into the dry tail).
      if (touched < 0 && (stage.mark || real >= 1) && (stroke ? waited : t) >= T.ensoAt) touched = t
      const want = touched < 0 ? 0 : done ? 1 : Math.max(real, Math.min(0.05, (t - touched) * 0.25))
      const pace = (0.36 + 1.26 * Math.sin(Math.PI * Math.min(1, shown))) / T.draw
      shown = Math.min(1, shown + Math.max(0, Math.min(pace * dt, (want - shown) * (1 - Math.exp(-dt / 0.16)))))
      if (want >= 1 && shown > 0.995) { shown = 1; mark('written') }
      plate.dataset.inkProgress = shown.toFixed(4)
      const number = String(Math.round(counted + (100 - counted) * shown)).padStart(3, '0')
      if (count && count.textContent !== number) count.textContent = number
      api.t = t; api.shown = shown; api.real = real
      if (!stroke && t > T.dotAt + 0.3) stopAt('dot')
      if (held && Number(stops[0]) > 0 && shown * 100 >= Number(stops[0])) stopAt(stops[0])
      if (stops[0]?.startsWith('t') && t >= Number(stops[0].slice(1))) stopAt(stops[0])

      if (stroke) {
        // The last stroke lands, the seal is pressed beside it, and the character sets off for its place.
        if (shown >= 1 && wrote < 0) wrote = t
        if (wrote >= 0 && pressed < 0 && t - wrote >= S.sealAt) { pressed = t; mark('seal'); if (seal) seal.dataset.pressed = '' }
        if (pressed >= 0 && sealPlate) sealPlate.dataset.inkProgress = Math.min(1, (t - pressed) / S.seal).toFixed(4)
        if (pressed >= 0 && t - pressed > S.seal + 0.05) stopAt('seal')
        if (pressed >= 0 && t - pressed >= S.travelAt || t >= T.hold && !held) release()
        return
      }
      if (shown >= 1 && launched >= 0 && t - launched > 1.3) stopAt('koi')
      // Everything is in: the koi comes for the dot. Its bite releases the page.
      if (launched < 0 && done && stage.koi && t >= T.koiAt && preload.dot) { launched = t; preload.phase = 'koi'; api.phase = 'koi'; mark('koi') }
      if (launched >= 0 && t - launched > T.bite || launched < 0 && shown >= 1 && t >= T.cap + 0.6 || t >= T.hold && !held) release()
    }
    raf = window.requestAnimationFrame(tick)

    return () => {
      window.cancelAnimationFrame(raf)
      window.clearTimeout(timer)
      for (const [type, options] of locks) window.removeEventListener(type, stop, options)
      document.body.removeAttribute('aria-busy')
      if (released) end()
    }
  }, [])

  const lines = (
    <>
      <p className="preloader__name">{person.name}</p>
      <p className="preloader__label"><span>Loading</span><span className="preloader__count" suppressHydrationWarning>000</span></p>
    </>
  )

  return (
    <div ref={root} className="preloader" data-no-feed="" data-nosnippet="">
      <p className="visually-hidden" role="status">Loading</p>
      <div className="preloader__sheet preloader__sheet--enso" aria-hidden="true">
        <span className="preloader__enso preloader__mark" data-ink-preload=""><InkPlate plate="mark-enso" reveal="manual" progress={0} /></span>
        {lines}
      </div>
      <div className="preloader__sheet preloader__sheet--stroke" aria-hidden="true">
        <span className="preloader__glyph preloader__mark" data-ink-preload=""><span className="ink-plate" data-ink-layer="over" data-ink-reveal="manual" data-ink-progress="0" data-ink-fit="contain" data-ink-tone="ink" /></span>
        <span className="preloader__seal" data-ink-preload=""><InkPlate plate="stamp-seal" tone="vermilion" reveal="manual" progress={0} /></span>
        {lines}
      </div>
      <div hidden dangerouslySetInnerHTML={{ __html: `<script>${FIRST_INK_SCRIPT}</script>` }} />
    </div>
  )
}
