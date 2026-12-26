'use client'

import gsap from 'gsap'
import { useEffect, useRef, useState } from 'react'
import { InkPlate } from '@/components/Plate'
import { NIGHT_PROJECTS } from '@/components/page/paintings'
import { paintings } from '@/content/paintings'
import { isStill } from '@/lib/motion'

/** The scroll beside the work list, in seconds: how long a row must hold the pointer or have lost it, the fall and the roll-up, when the ink starts in the fall and how long it runs, the progress a wipe starts from (nothing shows before it) and its length, and the hand-over after it. */
const T = { rest: 0.06, away: 0.14, pin: 0.04, fall: 0.44, settle: 0.4, inkAt: 0.3, ink: 1.1, from: 0.2, wipe: 0.62, hurry: 2.4, hand: 0.14, roll: 0.36, fade: 0.2 }
const WIDE = '(width >= 75rem) and (height >= 36rem) and (hover: hover) and (pointer: fine)'

/** The paintings whose subject needs another centre in this wider scroll than in the home's narrow frames. */
const FOCUS: Record<string, number> = { 'guinness': 0.86, 'johnnie-walker': 0.74, 'smirnoff': 0.82, 'the-bar-spain': 0.82, 'facet': 0.72, 'jeymyramos': 0.77, 'site-audits': 0.66, 'glyphscape': 0.83, 'digital-assets-academy': 0.8, 'terribooks': 0.86, 'alcohol-commerce-ai-assistant': 0.78 }
const focusOf = (slug: string): [number, number] => [FOCUS[slug] ?? paintings[slug]?.[0] ?? 0.5, 0.5]

const isNight = (slug: string | null): boolean => slug !== null && NIGHT_PROJECTS.includes(slug)

/** The painting of the row under the pointer or the focus, hung as a small scroll in the empty margin left of the list. It unrolls once, follows the rows, and each new painting arrives as ink over the last one; the Galaxy projects hang in night. The next paintings are loaded beside the current one. Decoration only: narrower windows and touch screens never see it. */
export function HangingIndex({ slugs }: { slugs: string[] }) {
  const frame = useRef<HTMLDivElement>(null)
  const order = useRef(slugs)
  const [base, setBase] = useState<string | null>(null)
  const [sheets, setSheets] = useState<string[]>([])
  useEffect(() => { order.current = slugs }, [slugs])

  useEffect(() => {
    const el = frame.current, section = el?.parentElement
    if (!el || !section) return
    const night = el.querySelector<HTMLElement>('.a-hang__night')
    const wide = matchMedia(WIDE), root = document.documentElement
    const s = { u: 0, ink: 0 }
    let phase: 'away' | 'falling' | 'open' | 'rolling' = 'away'
    let pointed: string | null = null, focused: string | null = null, want: string | null = null, since = 0, placed: string | null = null
    let shown: string | null = null, wiping: gsap.core.Tween | null = null, handing = 0, neighbours = '', running = false, scrolled = 0
    let motion: gsap.core.Timeline | null = null, soaking: gsap.core.Tween | null = null

    const now = () => performance.now() / 1000
    const still = () => isStill() || root.dataset.ink !== 'on'
    const ready = (slug: string) => !!window.__ink?.plates.some((plate) => plate.id === `project-${slug}` && plate.ready)
    const row = (slug: string) => section.querySelector<HTMLElement>(`[data-slug="${slug}"]`)
    const sheet = (slug: string) => el.querySelector<HTMLElement>(`.a-hang__sheet[data-ink-plate="project-${slug}"]`)
    const write = () => {
      el.style.setProperty('--ink-unroll', s.u.toFixed(4))
      el.style.setProperty('--hang-ey', s.u.toFixed(4))
      el.style.setProperty('--hang-roll', Math.sqrt(Math.max(0, 1 - Math.min(1, s.u))).toFixed(3))
      el.style.setProperty('--ink-progress', s.ink.toFixed(4))
    }
    // The dark part of the scroll as shares of its height from the top; none when both are equal.
    const dark = (from: number, to: number) => {
      if (!night) return
      night.style.display = to - from > 0.001 ? 'block' : 'none'
      night.style.top = from > 0.001 ? `${(from * 100).toFixed(2)}%` : '-2rem'
      night.style.bottom = to < 0.999 ? `${((1 - to) * 100).toFixed(2)}%` : '-2rem'
    }
    const tint = (slug: string | null) => { if (isNight(slug)) el.dataset.night = ''; else delete el.dataset.night }
    // Level with the row, whole inside the window, never past the ends of the list.
    const place = (slug: string) => {
      const line = row(slug), list = line?.parentElement
      if (!line || !list) return
      const at = section.getBoundingClientRect().top, r = line.getBoundingClientRect(), l = list.getBoundingClientRect(), h = el.offsetHeight
      const top = Math.min(Math.max(r.top + r.height / 2 - h / 2, 6.5 * 16, l.top), window.innerHeight - h - 2.5 * 16, l.bottom - h)
      el.style.setProperty('--a-hang-y', `${Math.round(Math.max(top, l.top) - at)}px`)
      placed = slug
    }
    const settle = () => { motion?.kill(); motion = null; soaking?.kill(); soaking = null; s.u = 1; s.ink = 1; phase = 'open'; el.dataset.hang = 'open'; write() }
    const show = (slug: string) => {
      shown = slug; setBase(slug); setSheets([]); neighbours = ''
      dark(0, isNight(slug) ? 1 : 0); tint(slug)
    }
    const fall = () => {
      motion?.kill()
      const from = s.u, left = Math.sqrt(1 - Math.min(1, from))
      phase = 'falling'; el.dataset.hang = from > 0.02 ? 'open' : 'falling'
      if (from <= 0.02) s.ink = 0
      motion = gsap.timeline({ onComplete: () => { phase = 'open'; motion = null; el.dataset.hang = 'open' } })
        .to(s, { u: 1, duration: T.fall * left, ease: from > 0.02 ? 'power2.out' : 'power2.in' }, from > 0.02 ? 0 : T.pin)
        .to(s, { u: 1.02, duration: 0.1, ease: 'power2.out' })
        .to(s, { u: 1, duration: T.settle, ease: 'sine.inOut' })
    }
    const roll = () => {
      motion?.kill(); phase = 'rolling'; el.dataset.hang = 'open'
      motion = gsap.timeline({ onComplete: hide }).to(s, { u: 0, duration: T.roll, ease: 'power2.inOut' }).call(() => { el.dataset.shown = 'fading' }).to({}, { duration: T.fade })
    }
    const hide = () => {
      motion?.kill(); motion = null; soaking?.kill(); soaking = null
      phase = 'away'; s.u = 0; s.ink = 0; shown = null; placed = null; delete el.dataset.shown; dark(0, 0); write()
      setSheets([]); neighbours = ''
    }
    const hang = (slug: string) => {
      if (shown !== slug) show(slug)
      el.style.transition = 'none'
      el.dataset.shown = ''; el.dataset.hang = 'rolled'
      place(slug); void el.offsetWidth; el.style.transition = ''
      if (still()) settle()
      else fall()
    }
    const wipe = (slug: string, over: HTMLElement) => {
      const front = { p: T.from }, from = isNight(shown), to = isNight(slug)
      wiping = gsap.to(front, {
        p: 1, duration: T.wipe, ease: 'power1.out',
        onUpdate: () => {
          over.dataset.inkProgress = front.p.toFixed(4)
          const share = (front.p - T.from) / (1 - T.from)
          if (from !== to) dark(to ? 0 : share, to ? share : 1)
        },
        // The scroll's own sheet takes the new painting under the one that just covered it, then the cover goes.
        onComplete: () => { wiping = null; handing = now() + T.hand; shown = slug; setBase(slug); tint(slug); dark(0, to ? 1 : 0) },
      })
    }

    const tick = () => {
      const t = now(), held = t - since
      if (want === null) {
        if (wiping) wiping.timeScale(T.hurry)
        else if (!handing && (phase === 'falling' || phase === 'open') && held > T.away) { if (still()) hide(); else roll() }
      } else if (phase === 'away' || phase === 'rolling') {
        if (held > T.rest) {
          if (phase === 'away') hang(want)
          else { el.dataset.shown = ''; place(want); fall() }
        }
      } else {
        if (still()) {
          if (phase !== 'open' || s.ink < 1) settle()
          if (wiping) { wiping.progress(1); wiping = null }
          if (shown !== want) { handing = 0; show(want) }
          if (placed !== want) place(want)
        } else {
          if (placed !== want && held > T.rest) place(want)
          if (wiping && shown !== want && held > T.rest && !sheet(want)) wiping.timeScale(T.hurry)
          if (!soaking && s.ink === 0 && shown && ready(shown) && s.u > T.inkAt) soaking = gsap.fromTo(s, { ink: 0.2 }, { ink: 1, duration: T.ink, ease: 'power2.out', onComplete: () => { soaking = null } })
          if (phase === 'open' && !wiping && !handing) {
            if (want !== shown && held > T.rest) {
              const over = sheet(want)
              if (!over) { if (!neighbours.includes(`|${want}|`)) { neighbours = `|${want}|`; setSheets([want]) } }
              else if (ready(want)) wipe(want, over)
            } else if (want === shown && s.ink > 0.6) {
              // Warm the rows above and below the one that is shown.
              const i = order.current.indexOf(shown), near = [order.current[i + 1], order.current[i - 1]].filter((slug): slug is string => !!slug)
              const key = `|${near.join('|')}|`
              if (key !== neighbours) { neighbours = key; setSheets(near) }
            }
          }
        }
      }
      // The page moved under the pointer: once it rests, the scroll comes back whole into the window.
      if (scrolled && t - scrolled > 0.12) { scrolled = 0; if (want !== null && placed === want) place(want) }
      if (handing && t > handing) { handing = 0; if (shown) { const over = sheet(shown); if (over) over.dataset.inkProgress = '0' } }
      write()
      if (phase === 'away' && want === null) { gsap.ticker.remove(tick); running = false }
    }
    const choose = () => {
      const next = wide.matches ? pointed ?? focused : null
      if (next === want) return
      want = next; since = now()
      if (want !== null && !running) { running = true; gsap.ticker.add(tick, false, true) }
    }
    const slugOf = (target: EventTarget | null) => (target instanceof Element ? target.closest<HTMLElement>('[data-slug]')?.dataset.slug ?? null : null)
    const over = (event: PointerEvent) => { if (event.pointerType === 'touch') return; pointed = slugOf(event.target); choose() }
    const leave = () => { pointed = null; choose() }
    const focus = (event: FocusEvent) => { focused = event.target instanceof Element && event.target.matches(':focus-visible') ? slugOf(event.target) : null; if (focused) pointed = null; choose() }
    const blur = () => { focused = null; choose() }
    const scroll = () => { if (running) scrolled = now() }
    section.addEventListener('pointerover', over)
    section.addEventListener('pointerleave', leave)
    section.addEventListener('focusin', focus)
    section.addEventListener('focusout', blur)
    window.addEventListener('scroll', scroll, { passive: true })
    wide.addEventListener('change', choose)
    return () => {
      section.removeEventListener('pointerover', over)
      section.removeEventListener('pointerleave', leave)
      section.removeEventListener('focusin', focus)
      section.removeEventListener('focusout', blur)
      window.removeEventListener('scroll', scroll)
      wide.removeEventListener('change', choose)
      gsap.ticker.remove(tick)
      motion?.kill(); soaking?.kill(); wiping?.kill()
    }
  }, [])

  return (
    <div ref={frame} className="frame frame--hang a-hang" aria-hidden="true" data-hang="rolled">
      <span className="a-hang__night" data-koi-night="" data-koi-night-feather="3" />
      <span className="frame__dot" />
      <span className="frame__clip">
        {base ? <InkPlate plate={`project-${base}`} fit="cover" focus={focusOf(base)} reveal="manual" backing hang sizes="15vw" className="frame__painting" /> : null}
        {sheets.map((slug) => <InkPlate key={slug} plate={`project-${slug}`} fit="cover" focus={focusOf(slug)} reveal="manual" progress={0} backing sizes="15vw" className="a-hang__sheet" />)}
      </span>
      <span className="frame__hang"><span className="frame__side" /><span className="frame__tone" /><span className="frame__rod" /><span className="frame__roll" /><span className="frame__rod frame__rod--bottom" /></span>
    </div>
  )
}
