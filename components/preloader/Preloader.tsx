'use client'

import { useEffect, useRef } from 'react'
import { InkPlate } from '@/components/ink/InkPlate'
import { person } from '@/content/person'
import { preload } from '@/lib/ink/preload'

/** The first drop, in seconds of drawn time (the clock stops while the tab is hidden). */
export const PRELOAD_TUNING = {
  // The dot lands, then the brush touches down.
  dotAt: 0.1,
  ensoAt: 0.38,
  // The fastest the whole circle is brushed, so the loading never ends before about 1.4 s.
  draw: 1.02,
  // Earliest the koi may enter once everything is in.
  koiAt: 0.5,
  // Loading that is still going at `cap` is treated as done, so the koi's bite still lands inside `hold`. Whatever happens the page is released by `hold`.
  cap: 3.1,
  hold: 5,
  // The longest the page waits for the koi's bite once it is on its way.
  bite: 3.4,
  // The ensō soaks away, the page arrives, and the preloader is taken down.
  soak: 0.6,
  out: 1.1,
  // Without a stage after this many milliseconds the two lines simply fade.
  noStage: 2500,
}

declare global {
  interface Window { __preloader?: { t: number; shown: number; real: number; phase: string; stopped: string; go(): void; marks: Record<string, number> } }
}

const WHEEL_KEYS = new Set(['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'PageDown', 'PageUp', 'Home', 'End', ' ', 'Spacebar'])

/** The preloader: a dot lands, an ensō is brushed round it as the page loads, the koi swims in and eats the dot, and at that bite the page arrives. The ink is drawn by the stage; this holds the two lines, the timing and the hand-off. */
export function Preloader() {
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const html = document.documentElement, el = root.current
    // Without WebGL2 the head script chose the plain fade, which CSS plays by itself: only the attribute is taken off afterwards.
    if (el && html.dataset.preload === 'plain') { const plain = window.setTimeout(() => html.removeAttribute('data-preload'), 950); return () => window.clearTimeout(plain) }
    if (!el || html.dataset.preload !== 'run') return
    const T = PRELOAD_TUNING
    const plate = el.querySelector<HTMLElement>('[data-ink-plate]'), box = el.querySelector<HTMLElement>('.preloader__enso'), count = el.querySelector<HTMLElement>('.preloader__count'), status = el.querySelector<HTMLElement>('[role="status"]')
    const api = window.__preloader = { t: 0, shown: 0, real: 0, phase: 'load', stopped: '', go() {}, marks: {} as Record<string, number> }
    // Review: ?prestop=dot,30,70,koi,bite,hero,t2.4 holds the frame at each moment in turn (a name, a percentage of the ensō, or t and seconds on the preloader's clock) until `__preloader.go()`.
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

    const end = (): void => {
      if (ended) return
      ended = true
      if (!stops.length) window.cancelAnimationFrame(raf)
      html.removeAttribute('data-preload')
      preload.phase = 'off'; preload.hold = false; preload.dot = null; preload.onBite = null
      mark('end')
    }
    const release = (): void => {
      if (released) return
      released = true; api.phase = 'release'
      mark('release')
      preload.phase = 'release'; preload.hold = false; preload.onBite = null
      html.dataset.preload = 'release'
      document.body.removeAttribute('aria-busy')
      if (status) status.textContent = ''
      for (const node of others) node.inert = false
      for (const [type, options] of locks) window.removeEventListener(type, stop, options)
      // Focus starts from the top of the document, so the first Tab lands on the skip link.
      if (document.activeElement instanceof HTMLElement && document.activeElement !== document.body) document.activeElement.blur()
      timer = window.setTimeout(end, T.out * 1000)
    }
    preload.onBite = () => { mark('bite'); release() }

    const tick = (now: number): void => {
      raf = window.requestAnimationFrame(tick)
      const dt = (last ? Math.min(0.1, (now - last) / 1000) : 0) * (window.__koi?.rate ?? 1)
      last = now
      if (released) {
        // The ensō soaks away into the paper.
        soak = Math.min(1, soak + dt / T.soak); after += dt
        if (plate) plate.dataset.inkSoak = (1 - (1 - soak) * (1 - soak)).toFixed(4)
        if (soak > 0.22) stopAt('bite')
        if (after > 1.25) stopAt('hero')
        if (stops[0]?.startsWith('t') && t + after >= Number(stops[0].slice(1))) stopAt(stops[0])
        return
      }
      // No stage (WebGL off, or it never started): the two lines fade and the page is there.
      if (html.dataset.ink === 'off' || preload.stage.frames === 0 && now - mounted > T.noStage) { mark('plain'); release(); return }
      if (preload.stage.frames === 0) return
      t += dt
      if (!preload.dot && t >= T.dotAt && box) { const r = box.getBoundingClientRect(); preload.dot = { x: r.left + r.width / 2, y: r.top + r.height / 2, born: performance.now() }; mark('dot') }

      // Real progress: fonts, the koi's textures, and the files of the plates on the first screen.
      const stage = preload.stage
      const fonts = fontsIn && document.fonts.status === 'loaded' ? 1 : 0, plates = stage.total ? stage.ready / stage.total : t > 0.5 ? 1 : 0
      let real = 0.15 * fonts + 0.25 * (stage.koi ? 1 : 0) + 0.6 * plates
      if (t >= T.cap) real = 1
      if (real >= 0.999) { real = 1; if (!done) { done = t; mark('loaded') } }
      // The brush: it touches down whatever the network does, follows the real progress, and takes its time over the whole stroke (slow off the paper, quick round the top, slow into the dry tail).
      const want = t < T.ensoAt ? 0 : Math.max(real, Math.min(0.05, (t - T.ensoAt) * 0.25))
      const pace = (0.36 + 1.26 * Math.sin(Math.PI * Math.min(1, shown))) / T.draw
      shown = Math.min(1, shown + Math.max(0, Math.min(pace * dt, (want - shown) * (1 - Math.exp(-dt / 0.16)))))
      if (want >= 1 && shown > 0.995) { shown = 1; mark('enso') }
      if (plate) plate.dataset.inkProgress = shown.toFixed(4)
      const number = String(Math.round(shown * 100)).padStart(3, '0')
      if (count && count.textContent !== number) count.textContent = number
      api.t = t; api.shown = shown; api.real = real
      if (t > T.dotAt + 0.3) stopAt('dot')
      if (stops.length && Number(stops[0]) > 0 && shown * 100 >= Number(stops[0])) stopAt(stops[0])
      if (shown >= 1 && launched >= 0 && t - launched > 1.3) stopAt('koi')
      if (stops[0]?.startsWith('t') && t >= Number(stops[0].slice(1))) stopAt(stops[0])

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

  return (
    <div ref={root} className="preloader" data-no-feed="">
      <p className="visually-hidden" role="status">Loading</p>
      <div className="preloader__sheet" aria-hidden="true">
        <span className="preloader__enso" data-ink-preload=""><InkPlate plate="mark-enso" reveal="manual" progress={0} /></span>
        <p className="preloader__name">{person.name}</p>
        <p className="preloader__label"><span>Loading</span><span className="preloader__count">000</span></p>
      </div>
    </div>
  )
}
