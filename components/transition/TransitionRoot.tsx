'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef } from 'react'
import { PLATES } from '@/lib/ink/manifest'
import { preload } from '@/lib/ink/preload'
import { sizedUrl } from '@/lib/ink/sizes'
import { prefersReducedMotion } from '@/lib/sideways'
import { createFlood, FLOOD_MAP, type Flood } from './flood'
import { TRANSITION_TUNING as T } from './tuning'

declare global {
  interface Window { __transition?: { phase: string; mode: string; marks: Record<string, number>; tuning: typeof T; navigate(href: string): void } }
}

// Project pages that are black: the flood stays and becomes their ground.
const NIGHT_PAGES = ['digital-assets-academy', 'galaxy-ventures', 'galaxy-gravity', 'galaxy-asset-management']
const MAP = sizedUrl(PLATES['bleed-2']?.arrival ?? '', FLOOD_MAP)

const frame = () => new Promise<number>((resolve) => window.requestAnimationFrame(resolve))
const frames = async (n: number) => { for (let i = 0; i < n; i++) await frame() }
const sleep = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms))
const smooth = (t: number) => t * t * (3 - 2 * t)
const outQuad = (t: number) => 1 - Math.pow(1 - t, 1.7)
// The soak opens at once in the middle, runs out, and slows into the corners.
const soakOut = (t: number) => 1 - Math.pow(1 - t, 1.45)

/** Plays `seconds` of an animation, calling `step` with 0..1 on every frame. */
async function play(seconds: number, step: (t: number) => void): Promise<void> {
  const start = performance.now(), total = Math.max(0.01, seconds) * 1000
  for (;;) {
    const now = await frame(), t = Math.min(1, (now - start) / total)
    step(t)
    if (t >= 1) return
  }
}

/** An internal link the transition may take: a plain left click on a same-origin page that is not this one. */
function takeable(event: MouseEvent): HTMLAnchorElement | null {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null
  const link = (event.target as Element | null)?.closest?.('a[href]')
  if (!(link instanceof HTMLAnchorElement)) return null
  return leads(link) ? link : null
}

/** Whether a link goes to another page of this site in this tab. */
function leads(link: HTMLAnchorElement): boolean {
  if (link.target && link.target !== '_self' || link.hasAttribute('download') || link.dataset.noTransition !== undefined || /\bexternal\b/.test(link.rel)) return false
  if (link.origin !== location.origin || !/^https?:$/.test(link.protocol)) return false
  if (link.pathname === location.pathname) return false
  return !link.closest('[data-tweaks], .tweaks')
}

/** The page transitions: ink flood (a cover above everything) or wash (the page's ink soaks into the paper). Takes internal link clicks; back and forward get a short in phase. */
export function TransitionRoot() {
  const router = useRouter()
  const pathname = usePathname()
  const canvas = useRef<HTMLCanvasElement>(null)
  const sheet = useRef<HTMLDivElement>(null)
  const arrived = useRef<(() => void) | null>(null)
  const popped = useRef(false)
  const live = useRef(pathname)

  // The new page has committed: whoever waits for it goes on. A back or forward step plays its short in phase.
  useEffect(() => {
    live.current = pathname
    const wake = arrived.current
    arrived.current = null
    if (wake) { wake(); return }
    if (!popped.current) return
    popped.current = false
    const html = document.documentElement
    void frames(2).then(() => {
      html.style.setProperty('--turn-in', `${T.back}s`)
      html.dataset.turn = 'back-in'
      preload.turn.wait = false
      window.setTimeout(() => { if (html.dataset.turn === 'back-in') delete html.dataset.turn }, T.back * 1000 + 60)
    })
  }, [pathname])

  useEffect(() => {
    const html = document.documentElement
    const api = window.__transition = { phase: 'idle', mode: T.mode, marks: {} as Record<string, number>, tuning: T, navigate: (href: string) => { void run(href, null) } }
    let flood: Flood | null = null, tried = false, busy = false
    const prefetched = new Set<string>()
    const mark = (name: string) => { api.marks[name] = Math.round(performance.now()) }
    const ready = (): Flood | null => {
      if (!tried && canvas.current) { tried = true; try { flood = createFlood(canvas.current, MAP) } catch { flood = null } }
      return flood
    }
    const blocked = () => T.mode === 'off' || prefersReducedMotion() || html.dataset.preload === 'run'
    const prefetch = (href: string) => { if (!prefetched.has(href)) { prefetched.add(href); try { router.prefetch(href) } catch { /* prefetch is a hint */ } } }

    // Waits for the new page to commit, then two frames for its layout and plates. Gives up after `T.wait`, and says whether the page came.
    const commit = (from: string) => new Promise<boolean>((resolve) => {
      let done = false
      const go = () => { if (done) return; done = true; window.clearTimeout(timer); void frames(2).then(() => resolve(live.current !== from)) }
      const timer = window.setTimeout(go, T.wait * 1000)
      if (live.current !== from) go(); else arrived.current = go
    })
    const startOfPage = () => { const main = document.getElementById('main'); main?.focus({ preventScroll: true }) }
    const night = (slug: string | null): boolean => {
      if (!slug || !NIGHT_PAGES.includes(slug)) return false
      const grounds = Array.from(document.querySelectorAll<HTMLElement>('#main [data-ink-night]'))
      for (const g of grounds) preload.whole.add(g)
      if (grounds.length) return true
      // A page painted black in CSS takes the hand-off too.
      for (const el of [document.body, document.getElementById('main'), document.querySelector('#main > *')]) {
        const c = el ? getComputedStyle(el).backgroundColor.match(/[\d.]+/g)?.map(Number) : null
        if (c && (c[3] ?? 1) > 0.9 && 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2] < 40) return true
      }
      return false
    }

    /** Out phase, navigate (or nothing, to play in place), in phase. */
    const run = async (href: string | null, origin: [number, number] | null): Promise<void> => {
      if (busy) return
      busy = true
      const mode = T.mode, from = live.current
      api.mode = mode; api.marks = {}; mark('start')
      const target = href ? new URL(href, location.href) : null
      const slug = target?.pathname.match(/^\/work\/([^/]+)/)?.[1] ?? null
      if (href) prefetch(href)
      preload.whole.clear()
      try {
        if (mode === 'flood') {
          const made = ready(), f = made?.works() ? made : null, el = canvas.current, plain = sheet.current
          const o: [number, number] = T.origin === 'centre' || !origin ? [window.innerWidth / 2, window.innerHeight / 2] : origin
          const frameOf = (inP: number, outP: number, alpha: number) => ({ inP, outP, alpha, origin: o, ragged: T.ragged, color: T.color })
          html.dataset.turn = 'flood'
          api.phase = 'out'
          // The ink reaches the last corner a little before its front has dried, so the new page is asked for then.
          let turned: Promise<boolean> | null = null
          const turn = (): Promise<boolean> => {
            if (turned) return turned
            preload.turn.wait = true
            if (!href) return turned = frames(2).then(() => false)
            const coming = commit(from)
            router.push(href)
            return turned = coming
          }
          if (f && el) { f.resize(); el.hidden = false; await play(T.floodIn, (t) => { f.draw(frameOf(outQuad(t), 0, 1)); if (t >= T.turnAt) void turn() }) }
          else if (plain) { plain.style.background = T.color; plain.hidden = false; await play(T.floodIn, (t) => { plain.style.opacity = String(smooth(t)) }) }
          mark('covered')
          api.phase = 'wait'
          const came = await turn()
          mark('arrived')
          if (came) startOfPage()
          api.phase = 'in'
          const dark = came && night(slug)
          preload.turn.wait = false
          if (f && el) {
            if (dark) await play(0.45, (t) => f.draw(frameOf(1, 0, 1 - smooth(t))))
            else await play(T.floodOut, (t) => f.draw(frameOf(1, soakOut(t), 1)))
            f.clear(); el.hidden = true
          } else if (plain) { await play(T.floodOut, (t) => { plain.style.opacity = String(1 - smooth(t)) }); plain.hidden = true }
        } else {
          html.style.setProperty('--turn-out', `${T.washOut}s`)
          html.style.setProperty('--turn-in', `${T.washIn}s`)
          html.style.setProperty('--turn-blur', `${T.blur}px`)
          html.dataset.turn = 'wash-out'
          api.phase = 'out'
          await play(T.washOut, (t) => { preload.turn.soak = t * t * (2 - t) })
          mark('washed')
          preload.turn.wait = true
          api.phase = 'wait'
          let came = false
          if (href) { router.push(href); came = await commit(from) } else await frames(2)
          preload.turn.soak = 0
          mark('arrived')
          if (came) startOfPage()
          api.phase = 'in'
          html.dataset.turn = 'wash-in'
          preload.turn.wait = false
          await sleep(T.washIn * 1000 + 40)
        }
      } finally {
        preload.turn.wait = false; preload.turn.soak = 0
        delete html.dataset.turn
        api.phase = 'idle'; mark('end')
        busy = false
      }
    }

    const onClick = (event: MouseEvent) => {
      const link = takeable(event)
      if (!link) return
      if (busy) { event.preventDefault(); return }
      if (blocked()) return
      event.preventDefault()
      // A keyboard activation has no point on the screen: the flood starts from the link itself.
      const r = link.getBoundingClientRect()
      const at: [number, number] = event.detail === 0 || event.clientX === 0 && event.clientY === 0 ? [r.left + r.width / 2, r.top + r.height / 2] : [event.clientX, event.clientY]
      void run(link.pathname + link.search + link.hash, [Math.min(Math.max(at[0], 0), window.innerWidth), Math.min(Math.max(at[1], 0), window.innerHeight)])
    }
    const onIntent = (event: Event) => {
      const link = (event.target as Element | null)?.closest?.('a[href]')
      if (link instanceof HTMLAnchorElement && leads(link)) { prefetch(link.pathname + link.search); if (T.mode === 'flood') ready() }
    }
    const onPop = () => {
      if (busy || blocked() || location.pathname === live.current) return
      // Back and forward: the old page goes at once, the new one arrives in its short in phase.
      popped.current = true
      preload.whole.clear()
      html.dataset.turn = 'back'
      preload.turn.wait = true
      window.setTimeout(() => { if (popped.current && html.dataset.turn === 'back') { popped.current = false; preload.turn.wait = false; delete html.dataset.turn } }, T.wait * 1000)
    }
    const onPlay = () => { if (!busy && T.mode !== 'off' && html.dataset.preload !== 'run') void run(null, null) }
    const onResize = () => flood?.resize()

    window.addEventListener('click', onClick, true)
    document.addEventListener('pointerover', onIntent, { capture: true, passive: true })
    document.addEventListener('focusin', onIntent, true)
    document.addEventListener('touchstart', onIntent, { capture: true, passive: true })
    // Capture, so this runs before the router's own listener, which commits a traversal synchronously.
    window.addEventListener('popstate', onPop, true)
    window.addEventListener('nijimi:transition-play', onPlay)
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('click', onClick, true)
      document.removeEventListener('pointerover', onIntent, true)
      document.removeEventListener('focusin', onIntent, true)
      document.removeEventListener('touchstart', onIntent, true)
      window.removeEventListener('popstate', onPop, true)
      window.removeEventListener('nijimi:transition-play', onPlay)
      window.removeEventListener('resize', onResize)
      flood?.destroy()
      preload.turn.wait = false; preload.turn.soak = 0
    }
  }, [router])

  return <>
    <canvas ref={canvas} className="turn-cover" aria-hidden="true" hidden />
    <div ref={sheet} className="turn-cover turn-cover--plain" aria-hidden="true" hidden />
  </>
}
