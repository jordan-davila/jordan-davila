'use client'

import { useEffect, useRef, type CSSProperties } from 'react'
import { InkPlate } from '@/components/ink/InkPlate'
import { person } from '@/content/person'
import { PLATES, plateUrl } from '@/lib/ink/manifest'
import { preload, PRELOAD_TUNING, STROKE_TUNING } from '@/lib/ink/preload'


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

/** Turns the stroke's plate into another plate: the stage reads only the box's data attributes, the sheet's `--tall` sizes the column. */
function write(el: HTMLElement, sheet: HTMLElement, id: string): void {
  const entry = PLATES[id]
  if (!entry || el.dataset.inkPlate === id) return
  el.dataset.inkKind = entry.kind
  el.dataset.inkSrc = plateUrl(entry.ink) ?? ''
  el.dataset.inkArrival = plateUrl(entry.arrival) ?? ''
  el.dataset.inkSize = `${entry.w} ${entry.h}`
  el.dataset.inkPlate = id
  el.style.aspectRatio = `${entry.w} / ${entry.h}`
  sheet.style.setProperty('--tall', String(entry.h / entry.w))
}

/** The preloader, in two designs. `enso`: a dot lands, an ensō is brushed round it as the page loads, the koi eats the dot and the page arrives. `stroke`: the page's own character is written large as the page loads, a seal is pressed, and the character travels to its place on the page. The ink is drawn by the stage; this holds the lines, the timing and the hand-off. */
export function Preloader() {
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = root.current
    const lines = () => {
      if (!el) return
      for (const name of el.querySelectorAll<HTMLElement>('.preloader__name')) { name.hidden = !PRELOAD_TUNING.name; name.style.display = PRELOAD_TUNING.name ? '' : 'none' }
      for (const label of el.querySelectorAll<HTMLElement>('.preloader__label')) { label.hidden = !PRELOAD_TUNING.label; label.style.display = PRELOAD_TUNING.label ? '' : 'none' }
    }
    lines()
    window.addEventListener('nijimi:preload-tuning', lines)
    return () => window.removeEventListener('nijimi:preload-tuning', lines)
  }, [])

  useEffect(() => {
    const html = document.documentElement, el = root.current
    // Without WebGL2 the head script chose the plain fade, which CSS plays by itself: only the attribute is taken off afterwards.
    if (el && html.dataset.preload === 'plain') { const plain = window.setTimeout(() => html.removeAttribute('data-preload'), 950); return () => window.clearTimeout(plain) }
    if (!el || html.dataset.preload !== 'run') return
    const T = PRELOAD_TUNING, S = STROKE_TUNING
    const stroke = html.dataset.preloadVariant === 'stroke'
    const sheet = el.querySelector<HTMLElement>(stroke ? '.preloader__sheet--stroke' : '.preloader__sheet--enso')
    const plateEl = sheet?.querySelector<HTMLElement>('.preloader__mark [data-ink-plate]') ?? null, box = sheet?.querySelector<HTMLElement>('.preloader__mark') ?? null
    const seal = sheet?.querySelector<HTMLElement>('.preloader__seal') ?? null, sealPlate = seal?.querySelector<HTMLElement>('[data-ink-plate]') ?? null
    const count = sheet?.querySelector<HTMLElement>('.preloader__count'), status = el.querySelector<HTMLElement>('[role="status"]')
    const api = window.__preloader = { t: 0, shown: 0, real: 0, phase: 'load', stopped: '', variant: stroke ? 'stroke' : 'enso', go() {}, marks: {} as Record<string, number> }
    // The stroke writes the page's own character: found now, while the page under the sheet is laid out but hidden.
    const home = stroke ? homeOf() : null
    if (stroke && plateEl && sheet && home?.dataset.inkPlate) write(plateEl, sheet, home.dataset.inkPlate)
    // Review: ?prestop=dot,30,70,koi,bite,hero,t2.4 (the ensō) or 30,70,seal,travel,t2.4 (the stroke) holds the frame at each moment in turn (a name, a percentage of the brush, or t and seconds on the preloader's clock) until `__preloader.go()`.
    const stops = (new URLSearchParams(window.location.search).get('prestop') ?? '').split(',').filter(Boolean)
    let paused: Animation[] = []
    const stopAt = (name: string): void => { if (stops[0] !== name || !window.__koi) return; stops.shift(); api.stopped = name; window.__koi.rate = 0; paused = document.getAnimations().filter((a) => a.playState === 'running'); for (const a of paused) a.pause() }
    api.go = () => { api.stopped = ''; if (window.__koi) window.__koi.rate = 1; for (const a of paused) a.play(); paused = [] }
    const mark = (name: string): void => { if (!(name in api.marks)) api.marks[name] = Math.round(performance.now()) }
    mark('start')
    preload.phase = 'load'; preload.hold = true; preload.dot = null; preload.stage.frames = 0
    document.body.setAttribute('aria-busy', 'true')
    // The page under the preloader takes no focus and no scroll until it is released.
    const others = Array.from(document.body.children).filter((node): node is HTMLElement => node instanceof HTMLElement && node !== el && !node.contains(el) && !node.hasAttribute('inert'))
    for (const node of others) node.inert = true
    const stop = (event: Event): void => { if (!(event instanceof KeyboardEvent) || WHEEL_KEYS.has(event.key)) { event.preventDefault(); event.stopPropagation() } }
    const locks: [string, AddEventListenerOptions][] = [['wheel', { capture: true, passive: false }], ['touchmove', { capture: true, passive: false }], ['keydown', { capture: true }]]
    for (const [type, options] of locks) window.addEventListener(type, stop, options)
    let fontsIn = false
    void document.fonts.ready.then(() => { fontsIn = true })

    const mounted = performance.now()
    let raf = 0, last = 0, t = 0, shown = 0, launched = -1, released = false, soak = 0, after = 0, done = 0, timer = 0, ended = false
    // The stroke: when the last stroke landed, when the seal went down, and how the character leaves (travel to its place or soak away).
    let wrote = -1, pressed = -1, travel: 'go' | 'soak' | '' = '', landed = false

    const end = (): void => {
      if (ended) return
      ended = true
      if (!stops.length) window.cancelAnimationFrame(raf)
      html.removeAttribute('data-preload')
      preload.phase = 'off'; preload.hold = false; preload.dot = null; preload.onBite = null
      if (home && !landed) preload.blank.delete(home)
      mark('end')
    }
    // The character lands on its place: the page's plate takes over whole in the same frame, the travelling one goes.
    const land = (): void => {
      if (landed || !home) return
      landed = true; mark('landed')
      preload.blank.delete(home); preload.whole.add(home)
      if (box) box.style.display = 'none'
    }
    // Where the character lives on the page, when it can travel there: on screen, upright, and the same plate.
    const flight = (): [number, number, number] | null => {
      if (!home || !box || home.dataset.inkPlate !== plateEl?.dataset.inkPlate) return null
      // The drawn character, not the box: a page may give its plate a box of another shape, and the ink is fitted inside.
      const [w, h] = (home.dataset.inkSize ?? '1 1').split(' ').map(Number)
      const ink = (r: DOMRect) => { const k = Math.min(r.width / w, r.height / h); return { x: r.left + (r.width - w * k) / 2, y: r.top + (r.height - h * k) / 2, w: w * k } }
      const a = box.getBoundingClientRect(), b = home.getBoundingClientRect(), from = ink(a), to = ink(b)
      // A place that bleeds a little off the edge (the home's character does) is still a place; one mostly off screen is not.
      const seen = Math.max(0, Math.min(b.right, window.innerWidth) - Math.max(b.left, 0)) * Math.max(0, Math.min(b.bottom, window.innerHeight) - Math.max(b.top, 0))
      if (!(to.w >= 8 && from.w >= 8) || seen < b.width * b.height * 0.8) return null
      const k = to.w / from.w
      // Scaled about the box's corner: where the drawn character's corner ends up is its place.
      return [to.x - a.left - (from.x - a.left) * k, to.y - a.top - (from.y - a.top) * k, k]
    }
    const release = (): void => {
      if (released) return
      released = true; api.phase = 'release'
      mark('release')
      if (stroke) {
        const move = flight()
        travel = move ? 'go' : 'soak'
        if (move && box && home) {
          preload.blank.add(home)
          box.style.transformOrigin = '0 0'
          box.style.transition = `transform ${S.travel}s cubic-bezier(0.62, 0, 0.18, 1)`
          box.style.transform = `translate(${move[0]}px, ${move[1]}px) scale(${move[2]})`
          mark('travel')
        }
        if (seal) seal.dataset.out = ''
      }
      preload.phase = 'release'; preload.hold = false; preload.onBite = null
      html.dataset.preload = 'release'
      document.body.removeAttribute('aria-busy')
      if (status) status.textContent = ''
      for (const node of others) node.inert = false
      for (const [type, options] of locks) window.removeEventListener(type, stop, options)
      // Focus starts from the top of the document, so the first Tab lands on the skip link.
      if (document.activeElement instanceof HTMLElement && document.activeElement !== document.body) document.activeElement.blur()
      timer = window.setTimeout(end, (stroke ? (travel === 'go' ? S.travel : S.soak) + S.out : T.out) * 1000)
    }
    preload.onBite = stroke ? null : () => { mark('bite'); release() }

    const tick = (now: number): void => {
      raf = window.requestAnimationFrame(tick)
      const dt = (last ? Math.min(0.1, (now - last) / 1000) : 0) * (window.__koi?.rate ?? 1)
      last = now
      if (released) {
        // The ensō (or a character that cannot travel) soaks away into the paper; the seal always does.
        after += dt
        if (!stroke || travel === 'soak') { soak = Math.min(1, soak + dt / (stroke ? S.soak : T.soak)); if (plateEl) plateEl.dataset.inkSoak = (1 - (1 - soak) * (1 - soak)).toFixed(4) }
        if (stroke && sealPlate) { const k = Math.min(1, after / S.soak); sealPlate.dataset.inkSoak = (1 - (1 - k) * (1 - k)).toFixed(4) }
        if (stroke && travel === 'go' && after >= S.travel) land()
        if (!stroke && soak > 0.22) stopAt('bite')
        if (stroke && after > S.travel * 0.4) stopAt('travel')
        if (after > 1.25) stopAt('hero')
        if (stops[0]?.startsWith('t') && t + after >= Number(stops[0].slice(1))) stopAt(stops[0])
        return
      }
      // No stage (WebGL off, or it never started): the two lines fade and the page is there.
      if (html.dataset.ink === 'off' || preload.stage.frames === 0 && now - mounted > T.noStage) { mark('plain'); release(); return }
      if (preload.stage.frames === 0) return
      t += dt
      if (!stroke && !preload.dot && t >= T.dotAt && box) { const r = box.getBoundingClientRect(); preload.dot = { x: r.left + r.width / 2, y: r.top + r.height / 2, born: performance.now() }; mark('dot') }

      // Real progress: fonts, the koi's textures, and the files of the plates on the first screen.
      const stage = preload.stage
      const fonts = fontsIn && document.fonts.status === 'loaded' ? 1 : 0, plates = stage.total ? stage.ready / stage.total : t > 0.5 ? 1 : 0
      let real = 0.15 * fonts + 0.25 * (stage.koi ? 1 : 0) + 0.6 * plates
      if (t >= T.cap) real = 1
      if (real >= 0.999) { real = 1; if (!done) { done = t; mark('loaded') } }
      // The brush: it touches down whatever the network does, follows the real progress, and takes its time over the whole stroke (slow off the paper, quick through the middle, slow into the dry tail).
      const want = t < T.ensoAt ? 0 : Math.max(real, Math.min(0.05, (t - T.ensoAt) * 0.25))
      const pace = (0.36 + 1.26 * Math.sin(Math.PI * Math.min(1, shown))) / T.draw
      shown = Math.min(1, shown + Math.max(0, Math.min(pace * dt, (want - shown) * (1 - Math.exp(-dt / 0.16)))))
      if (want >= 1 && shown > 0.995) { shown = 1; mark(stroke ? 'written' : 'enso') }
      if (plateEl) plateEl.dataset.inkProgress = shown.toFixed(4)
      const number = String(Math.round(shown * 100)).padStart(3, '0')
      if (count && count.textContent !== number) count.textContent = number
      api.t = t; api.shown = shown; api.real = real
      if (!stroke && t > T.dotAt + 0.3) stopAt('dot')
      if (stops.length && Number(stops[0]) > 0 && shown * 100 >= Number(stops[0])) stopAt(stops[0])
      if (stops[0]?.startsWith('t') && t >= Number(stops[0].slice(1))) stopAt(stops[0])

      if (stroke) {
        // The last stroke lands, the seal is pressed beside it, and the character sets off for its place.
        if (shown >= 1 && wrote < 0) wrote = t
        if (wrote >= 0 && pressed < 0 && t - wrote >= S.sealAt) { pressed = t; mark('seal'); if (seal) seal.dataset.pressed = '' }
        if (pressed >= 0 && sealPlate) sealPlate.dataset.inkProgress = Math.min(1, (t - pressed) / S.seal).toFixed(4)
        if (pressed >= 0 && t - pressed > S.seal + 0.05) stopAt('seal')
        if (pressed >= 0 && t - pressed >= S.travelAt || t >= T.hold) release()
        return
      }
      if (shown >= 1 && launched >= 0 && t - launched > 1.3) stopAt('koi')
      // Everything is in: the koi comes for the dot. Its bite releases the page.
      if (launched < 0 && done && stage.koi && t >= T.koiAt && preload.dot) { launched = t; preload.phase = 'koi'; api.phase = 'koi'; mark('koi') }
      if (launched >= 0 && t - launched > T.bite || launched < 0 && shown >= 1 && t >= T.cap + 0.6 || t >= T.hold) release()
    }
    raf = window.requestAnimationFrame(tick)

    return () => {
      window.cancelAnimationFrame(raf)
      window.clearTimeout(timer)
      for (const [type, options] of locks) window.removeEventListener(type, stop, options)
      for (const node of others) node.inert = false
      document.body.removeAttribute('aria-busy')
      if (released) end()
    }
  }, [])

  const entry = PLATES[FALLBACK]
  const tall = entry ? entry.h / entry.w : 1

  return (
    <div ref={root} className="preloader" data-no-feed="">
      <p className="visually-hidden" role="status">Loading</p>
      <div className="preloader__sheet preloader__sheet--enso" aria-hidden="true">
        <span className="preloader__enso preloader__mark" data-ink-preload=""><InkPlate plate="mark-enso" reveal="manual" progress={0} /></span>
        <p className="preloader__name">{person.name}</p>
        <p className="preloader__label"><span>Loading</span><span className="preloader__count">000</span></p>
      </div>
      <div className="preloader__sheet preloader__sheet--stroke" aria-hidden="true" style={{ '--tall': tall } as CSSProperties}>
        <span className="preloader__glyph preloader__mark" data-ink-preload=""><InkPlate plate={FALLBACK} reveal="manual" progress={0} /></span>
        <span className="preloader__seal" data-ink-preload=""><InkPlate plate="stamp-seal" tone="vermilion" reveal="manual" progress={0} /></span>
        <p className="preloader__name">{person.name}</p>
        <p className="preloader__label"><span>Loading</span><span className="preloader__count">000</span></p>
      </div>
    </div>
  )
}
