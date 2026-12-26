import gsap from 'gsap'
import { createBoxes } from '@/lib/ink/boxes'
import { createInk, INK_GPU, type InkFrame, type InkLayer } from '@/lib/ink/plates'
import { SCROLL_TUNING, refreshScrollTuning, getLenis, frameClock } from '@/lib/scroll'
import { INK_TUNING } from '@/lib/ink/tuning'
import { isStill, onMotion } from '@/lib/motion'
import { NIGHT_TUNING } from '@/lib/ink/night'
import { preload, PRELOAD_TUNING } from '@/lib/ink/preload'
import { bodyReach, bodyUnder, createManners, MANNERS_TUNING, type Box, type MannersInput, type Spot } from './manners'
import { autoPoints, bodyCost, buildPath, PATH_TUNING, type KoiPath, type PathPoint, type PathSample } from './path'
import { createRide, type RideOutput } from './ride'
import { createKoiMesh, type KoiMesh, type KoiPose } from './mesh'
import { createRenderer, MAX_MARKS, MAX_NIGHTS, MAX_STAMPS, type FrameView, type KoiRenderer } from './renderer'
import { rig } from './rig'
import { KOI_TUNING } from './tuning'
import { createKoi, type KoiInput, type KoiState } from './sim'

/** Caller-side tuning of the stage. Lengths in body lengths (BL) unless named otherwise. */
export const STAGE_TUNING = {
  segments: 20,
  sizeVw: 30,
  sizePhoneVw: 62,
  featherVw: 5,
  // Seconds constant of the size ease (settles in about a second).
  sizeEase: 0.3,
  // A nearer anchor must beat the current one by this factor before the koi leaves.
  anchorHysteresis: 0.9,
  // Scroll lead: the target runs ahead of a moving page by velocity × seconds, capped in vw.
  leadSeconds: 0.22,
  leadVw: 9.6,
  // The preloader's dot: its size against a fed dot, seconds between the rings it sends while the page loads, and the koi's speed (BL/s) as it comes in.
  preDot: 1.3,
  preRing: 2.1,
  preSpeed: 1.1,
  pelletMax: 5,
  pelletLife: 12,
  dotRadius: 0.0125,
  firstFeedDelay: 1.5,
  firstFeedAhead: 0.8,
  // Sinking at speed: scale and ink lost at full sink, and the BL/s range that maps to it.
  sinkScale: 0.035,
  sinkLight: 0.12,
  sinkFrom: 0.75,
  sinkTo: 1.7,
  // Wash: stamp radius, ink laid along the tail's path (1 saturates the ribbon), and the tail speeds (BL/s) between which it fades in.
  washRadius: 0.026,
  washStrength: 0.6,
  washVeilRadius: 0.12,
  washVeil: 0.6,
  washFrom: 0.1,
  washTo: 0.75,
  // Beat ripples: seconds between rings at the weakest and strongest beat, and the weakest beat that draws one.
  beatGapSlow: 2.4,
  beatGapFast: 0.5,
  beatMin: 0.24,
  fadeSeconds: 0.5,
  dprMax: 2,
}

const NO_FEED = 'a, button, input, select, textarea, label, summary, video, [data-no-feed]'
// Right presses here keep the browser's menu: everything feeding refuses, plus pictures and text.
const NO_LURE = `${NO_FEED}, img:not(.ink-plate__img), picture, svg, iframe, p, h1, h2, h3, h4, h5, h6, li, dt, dd, figcaption, blockquote, pre, code, [contenteditable], [data-koi-avoid], [data-frame]`
const DESKTOP = '(width >= 64rem) and (height >= 36rem)'
const FIRST_DOT_KEY = 'koi:first-dot'

/** Options for a stage. `debug` draws the spine, the target and the loiter ring, and labels the ink plates. */
export type StageOptions = { debug?: boolean }

/** A running stage: `ink` is its plate layer, null when the stage is off. */
export type Stage = { destroy(): void; ink: InkLayer | null }

/** What `window.__koi` exposes for tests and the lab. */
export type KoiApi = {
  feed(x: number, y: number): boolean
  readonly state: KoiState | null
  readonly perf: { ms: number; max: number; frame: number }
  readonly info: { length: number; pellets: number; reduced: boolean; anchors: number; nights: number; target: number[]; loiter: number; view: number[]; spot: number; resting: boolean; arrived: boolean; holding: boolean; boxes: number; mode: 'path' | 'spots'; path: { points: number; total: number; minRadius: number; minRadiusBL: number; monotonic: boolean; axis: string; auto: boolean } | null; ride: { mode: string; s: number; sT: number; standby: number; dir: number; station: number } | null; under: boolean; lure: boolean; underBy: number; underBox: number[] | null }
  /** The last frame, for measurements: sim steps, the scroll-mapped target in space pixels, the space origin in canvas pixels, the mode. */
  readonly frame: { steps: number; tx: number; ty: number; ox: number; oy: number; mode: string; u: number }
  /** Send the koi to the nth anchor in the document (tests and the lab). */
  hop(index: number): void
  scatter(): void
  home(): void
  /** Time scale of the whole stage: 1 runs, 0 holds the frame (review captures). */
  rate: number
  /** Called after each drawn frame while the drawing buffer still holds it (captures in the lab). */
  afterFrame: ((canvas: HTMLCanvasElement) => void) | null
}

declare global {
  interface Window { __koi?: KoiApi; __tune?: { ink: typeof INK_TUNING; gpu: typeof INK_GPU; koi: typeof KOI_TUNING; stage: typeof STAGE_TUNING; path: typeof PATH_TUNING; scroll: typeof SCROLL_TUNING; night: typeof NIGHT_TUNING; preloader: typeof PRELOAD_TUNING; lenis: typeof getLenis; refreshScroll(): void; refreshPreloader(): void } }
}

type Pellet = { id: number; x: number; y: number; born: number; held: boolean }
type Meta = { size: number; sizePhone: number; loiter: number; weight: number; heading: number | null; hold: boolean }
type Ripple = { live: boolean; x: number; y: number; t0: number; dur: number; r0: number; r1: number; alpha: number; width: number; seed: number }
type Still = { mesh: KoiMesh; pose: KoiPose; local: Float32Array; localChain: Float32Array; x: number; y: number; alpha: number; anchor: object | null; turn: number; time: number }

const clamp = (x: number, a: number, b: number): number => Math.max(a, Math.min(b, x))
const smooth = (a: number, b: number, x: number): number => { const t = b === a ? (x >= b ? 1 : 0) : clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }

/** Run the koi on a canvas: measures the page, steps the swimmer, draws, and cleans up on destroy. */
export function createStage(canvas: HTMLCanvasElement, options: StageOptions = {}): Stage {
  const T = STAGE_TUNING, M = MANNERS_TUNING
  const root = document.documentElement
  const N = T.segments
  let destroyed = false

  const turnOff = (): void => { root.dataset.koi = 'off'; root.dataset.ink = 'off'; canvas.style.visibility = 'hidden' }
  const query = new URLSearchParams(window.location.search)
  const forcedOff = query.get('koi') === 'off' || query.get('ink') === 'off'
  let renderer: KoiRenderer | null = null
  if (!forcedOff) { try { renderer = createRenderer(canvas, rig) } catch (error) { console.error(error) } }
  if (!renderer) { turnOff(); return { ink: null, destroy() { delete root.dataset.koi; delete root.dataset.ink; canvas.style.visibility = '' } } }
  root.dataset.koi = 'on'
  const ink = createInk(canvas, renderer)
  ink.setDebug(!!options.debug)
  const inkFrame: InkFrame = { dt: 0, now: 0, canvas: canvas.getBoundingClientRect(), space: canvas.getBoundingClientRect(), spaceElement: null, reduced: false, hold: false, live: false, dpr: 1 }

  const sharp = Math.max(window.innerWidth, window.innerHeight) * Math.min(window.devicePixelRatio || 1, T.dprMax) >= 1800
  let requested = false, compiled = false
  const loadTextures = (): void => { requested = true; renderer?.load(sharp).catch((error: unknown) => { if (!destroyed) { console.error(error); turnOff() } }) }

  const desktopQuery = window.matchMedia(DESKTOP)
  const fineQuery = window.matchMedia('(hover: hover) and (pointer: fine)')
  let reduced = isStill()

  // Page elements, rescanned a few times a second so hover behaviours can add and remove them.
  let space: Element = root
  let anchors: HTMLElement[] = [], nights: HTMLElement[] = [], avoids: HTMLElement[] = [], pathEls: HTMLElement[] = []
  let holdEl: HTMLElement | null = null
  let scanIn = 0, active = true, scanned = false
  const avoidBoxes = createBoxes(), anchorBoxes = createBoxes()
  const metas = new Map<HTMLElement, Meta>()
  const numberOf = (value: string | undefined, fallback: number): number => { const n = parseFloat(value ?? ''); return Number.isFinite(n) ? n : fallback }
  const scan = (): void => {
    // One koi per page: a stage marked data-koi-lead wins, then a contained stage, then the first in the document.
    const stages = Array.from(document.querySelectorAll<HTMLCanvasElement>('canvas.koi-stage'))
    const lead = stages.find((c) => c.dataset.koiLead !== undefined) ?? stages.find((c) => c.classList.contains('koi-stage--contained')) ?? stages[0] ?? canvas
    if ((lead === canvas) !== active) { active = lead === canvas; if (!active) { renderer?.begin(view, 1); koi = null; pellets.length = 0 } }
    if (active && root.dataset.ink !== 'on' && root.dataset.koi === 'on') root.dataset.ink = 'on'
    if (active && window.__koi !== api) { window.__koi = api; window.__ink = ink.api }
    if (active && !requested) loadTextures()
    // The space is the marked element around the canvas, or else the nearest one beside it (a page may mark both
    // <main> and a moving track: the one closest to the canvas wins).
    let found: Element | null = null
    for (let up = canvas.parentElement; up && !found; up = up.parentElement) found = up.matches('[data-koi-space]') ? up : up.querySelector('[data-koi-space]')
    space = found ?? root
    anchors = Array.from(document.querySelectorAll<HTMLElement>('[data-koi-anchor]'))
    nights = Array.from(document.querySelectorAll<HTMLElement>('[data-koi-night]')).slice(0, MAX_NIGHTS)
    avoids = Array.from(document.querySelectorAll<HTMLElement>('[data-koi-avoid]'))
    pathEls = Array.from(space.querySelectorAll<HTMLElement>('[data-koi-path]'))
    holdEl = space.querySelector<HTMLElement>('[data-koi-anchor][data-koi-hold]')
    metas.clear()
    for (const el of anchors) {
      const d = el.dataset, heading = numberOf(d.koiHeading, NaN)
      metas.set(el, { size: numberOf(d.koiSize, 0) || T.sizeVw, sizePhone: numberOf(d.koiSizePhone, 0) || T.sizePhoneVw, loiter: numberOf(d.koiLoiter, 0) || M.loiterVw, weight: Math.max(0, numberOf(d.koiWeight, 1)), heading: Number.isNaN(heading) ? null : heading * Math.PI / 180, hold: d.koiHold !== undefined })
    }
    avoidBoxes.sync(avoids); anchorBoxes.sync(anchors)
    scanned = true
  }

  // Swimmer.
  let koi: ReturnType<typeof createKoi> | null = null
  let mesh: KoiMesh = createKoiMesh(rig)
  let length = 0
  let anchor: object | null = null
  let manners = createManners(((Math.floor(performance.now()) % 7919) + 1) * 2654435761)
  const spots: Spot[] = [], spotPool: Spot[] = [], boxes: Box[] = []
  const virtual: Spot = { key: canvas, x: 0, y: 0, size: 0, loiter: 0, weight: 1, heading: null, hold: false, inView: true, centre: 0 }
  let virtualSet = false, wanted = 0, preDot = 0, preRingAt = 0, preBitten = false
  const mannersInput: MannersInput = { dt: 0, spots, boxes, viewX: 0, viewY: 0, viewW: 1, viewH: 1, scrolled: 0, state: null, length: 0, busy: false }
  let mannersOut: ReturnType<typeof manners.update> | null = null
  const warned = new WeakSet<object>()
  let time = 0, last = 0
  let arrivedAt = -1, firstDotDone = false
  try { firstDotDone = window.sessionStorage.getItem(FIRST_DOT_KEY) === '1' } catch { firstDotDone = true }
  const input: KoiInput = { dt: 0, target: { x: 0, y: 0 }, loiter: 0, view: { x: 0, y: 0, w: 1, h: 1 }, pointer: null, pellets: [], obstacles: [], calm: false, rest: null }
  const pointer = { x: 0, y: 0, vx: 0, vy: 0 }
  const pose: KoiPose = { points: new Float32Array(2 * (N + 1)), chain: new Float32Array(2 * (N + 1)), segments: N, length: 1, finL: 0.8, finR: 0.8, heading: 0 }
  const pellets: Pellet[] = []
  const eaten: { x: number; y: number; t0: number; size: number }[] = []
  const ripples: Ripple[] = Array.from({ length: 24 }, () => ({ live: false, x: 0, y: 0, t0: 0, dur: 1, r0: 0, r1: 1, alpha: 0, width: 1, seed: 0 }))
  let nextPellet = 1, lastBeatRing = -10, sink = 0
  let prevOx = 0, prevOy = 0, hasOrigin = false, leadX = 0, leadY = 0
  const prevTips = new Float32Array(6); let hasTips = false
  let pointerX = 0, pointerY = 0, pointerSeen = false, pointerLastX = 0, pointerLastY = 0, pointerFresh = false
  let stampCount = 0
  const view: FrameView = { width: 1, height: 1, originX: 0, originY: 0, nights: new Float32Array(MAX_NIGHTS * 4), feathers: new Float32Array(MAX_NIGHTS), nightCount: 0, time: 0 }
  const perf = { ms: 0, max: 0, frame: 0 }
  const debugBuffer = new Float32Array(512)
  let stills: Still[] = [], appear = 1

  // Path mode: the built path, its signature, the ride that moves the koi on it, and the lure.
  let koiPath: KoiPath | null = null, pathKey = '', pathIn = 0, pathAuto = false, wasPath = false
  let ride = createRide(1), rideOut: RideOutput | null = null
  const rideInput = { dt: 0, path: null as unknown as KoiPath, u: 0, view: input.view, boxes, state: null as unknown as KoiState, length: 0, excursion: null as 'feed' | 'lure' | null, lure: null as { x: number; y: number } | null }
  const scratch: PathSample = { x: 0, y: 0, tx: 1, ty: 0 }
  let settleU = 0, settleFor = 0, stillS = 0
  let lureOn = false, lurePaper = false, lureX = 0, lureY = 0, warnedHuge = false
  const lurePoint = { x: 0, y: 0 }, noPellets: Pellet[] = []
  const trace = { steps: 0, tx: 0, ty: 0, ox: 0, oy: 0, mode: '', u: 0 }
  const warnedPath = new Set<string>()
  const allBoxes: Box[] = []

  /** Measure the page's path points (or build the automatic path) and rebuild when they moved. False when there is no path here. */
  const preparePath = (cr: DOMRect, sr: DOMRect, axisX: boolean, phone: boolean, vw: number, u: number): boolean => {
    if (koiPath && --pathIn > 0) return true
    pathIn = 12
    const points: PathPoint[] = []
    let size = (phone ? T.sizePhoneVw : T.sizeVw) * vw * KOI_TUNING.size
    for (const el of pathEls) {
      const r = el.getBoundingClientRect()
      if (r.width === 0 && r.height === 0) continue
      const d = el.dataset, at = parseFloat((phone ? d.koiAtPhone ?? d.koiAt : d.koiAt) ?? ''), heading = parseFloat((phone ? d.koiHeadingPhone ?? d.koiHeading : d.koiHeading) ?? ''), vwSize = parseFloat((phone ? d.koiSizePhone : d.koiSize) ?? '')
      if (Number.isFinite(vwSize) && vwSize > 0) size = clamp(vwSize * (phone && d.koiUnit === 'box' ? r.height : vw) * KOI_TUNING.size, 40, 4000)
      points.push({ x: r.left + r.width / 2 - sr.left, y: r.top + r.height / 2 - sr.top, at: Number.isFinite(at) ? at : null, size, heading: Number.isFinite(heading) ? heading * Math.PI / 180 : null })
    }
    const view = axisX ? cr.width : cr.height, scroll0 = u - window.scrollY
    let auto = false
    if (!points.length) {
      // No authored points: the opening (hold) spot, then a gentle S down the widest free corridor. Vertical pages only.
      if (axisX) { koiPath = null; return false }
      auto = true
      let first: PathPoint | null = null
      if (holdEl) {
        const r = holdEl.getBoundingClientRect(), m = metas.get(holdEl), h = parseFloat(holdEl.dataset.koiHeading ?? '0') * Math.PI / 180 || 0
        const L = clamp((phone ? m?.sizePhone ?? T.sizePhoneVw : m?.size ?? T.sizeVw) * vw * KOI_TUNING.size, 40, 4000)
        if (r.width || r.height) first = { x: r.left + r.width / 2 - sr.left + Math.cos(h) * M.bodyAt * L, y: r.top + r.height / 2 - sr.top + Math.sin(h) * M.bodyAt * L, at: null, size: L, heading: h }
      }
      allBoxes.length = 0
      for (const el of avoids) { const r = el.getBoundingClientRect(); if (r.width > 0 && r.height > 0 && !el.closest('.site-header, [data-site-header]')) allBoxes.push({ l: r.left - sr.left, t: r.top - sr.top, r: r.right - sr.left, b: r.bottom - sr.top }) }
      const autoSize = clamp((phone ? T.sizePhoneVw : 26) * vw * KOI_TUNING.size, 40, 4000)
      let swing = PATH_TUNING.autoSwing
      for (let k = 0; k < 4; k++) {
        points.length = 0
        points.push(...autoPoints(first, allBoxes, sr.width, sr.height, view, autoSize, swing))
        const key = `${points.map((p) => `${p.x.toFixed(0)},${p.y.toFixed(0)},${p.size.toFixed(0)}`).join(';')}|${view}|${scroll0.toFixed(0)}`
        if (key === pathKey && koiPath) return true
        const built = buildPath(points, 'y', view, scroll0)
        if (built.minRadiusBL >= PATH_TUNING.minRadius || k === 3) { pathKey = key; koiPath = built; break }
        swing *= 0.5
      }
    } else {
      const key = `${points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)},${p.at},${p.size.toFixed(0)},${p.heading}`).join(';')}|${axisX}|${view}|${scroll0.toFixed(0)}`
      if (key === pathKey && koiPath) return true
      pathKey = key
      koiPath = buildPath(points, axisX ? 'x' : 'y', view, scroll0)
    }
    pathAuto = auto
    const built = koiPath
    if (built && process.env.NODE_ENV !== 'production') {
      const tag = `${location.pathname}|${phone}`
      if (!built.monotonic && !warnedPath.has(`m${tag}`)) { warnedPath.add(`m${tag}`); console.warn('koi: [data-koi-path] points reach the koi out of scroll order; later points were moved on to keep it monotonic', Array.from(built.pointU)) }
      if (built.minRadiusBL < PATH_TUNING.minRadius && !warnedPath.has(`r${tag}`)) { warnedPath.add(`r${tag}`); console.warn(`koi: the path bends to ${built.minRadius.toFixed(0)} px (${built.minRadiusBL.toFixed(2)} body lengths) at ${built.minRadiusAt.toFixed(0)} px of arc, tighter than ${PATH_TUNING.minRadius}`) }
    }
    return !!koiPath
  }

  // Debug: the path, its points with the koi's length there, where each point will sit on screen when the koi reaches it, the scroll-mapped place.
  let polyline: Float32Array | null = null, polylineOf: KoiPath | null = null
  const drawPath = (P: KoiPath, ox: number, oy: number, cr: DOMRect, u: number, axisX: boolean): void => {
    if (!renderer) return
    if (polylineOf !== P) { polyline = P.polyline(); polylineOf = P }
    const line = polyline as Float32Array, d = debugBuffer, count = line.length / 2
    const l = -ox - 200, r = -ox + cr.width + 200, t = -oy - 200, b = -oy + cr.height + 200
    let from = -1
    const flush = (to: number): void => { if (from < 0) return; for (let k = from; k < to; k += 249) { const n = Math.min(250, to - k + 1); if (n > 1) renderer?.lines(line.subarray(k * 2, (k + n) * 2), n, 'strip', 0.95, 0.25, 0.1, 0.85) } from = -1 }
    for (let k = 0; k < count; k++) { const x = line[k * 2], y = line[k * 2 + 1], inside = x > l && x < r && y > t && y < b; if (inside && from < 0) from = k; if (!inside && from >= 0) flush(k) }
    flush(count - 1)
    for (let i = 0; i < P.points.length; i++) {
      const p = P.points[i]
      P.sample(P.pointS[i], scratch)
      d[0] = p.x - 12; d[1] = p.y - 12; d[2] = p.x + 12; d[3] = p.y + 12; d[4] = p.x - 12; d[5] = p.y + 12; d[6] = p.x + 12; d[7] = p.y - 12
      d[8] = p.x; d[9] = p.y; d[10] = p.x - scratch.tx * p.size; d[11] = p.y - scratch.ty * p.size
      renderer.lines(d, 6, 'lines', 0.1, 0.35, 0.9, 1)
      // Where this point will be on screen when the koi reaches it, joined to the point (points within a viewport of scroll).
      const shift = P.pointU[i] - u
      if (Math.abs(shift) > P.view) continue
      const gx = axisX ? p.x - shift : p.x, gy = axisX ? p.y : p.y - shift
      d[0] = p.x; d[1] = p.y; d[2] = gx; d[3] = gy; d[4] = gx - (axisX ? 0 : 18); d[5] = gy - (axisX ? 18 : 0); d[6] = gx + (axisX ? 0 : 18); d[7] = gy + (axisX ? 18 : 0)
      renderer.lines(d, 4, 'lines', 0.1, 0.65, 0.3, 0.7)
    }
    if (rideOut) {
      P.sample(rideOut.sT, scratch)
      for (let i = 0; i <= 32; i++) { d[i * 2] = scratch.x + Math.cos(i / 32 * Math.PI * 2) * 22; d[i * 2 + 1] = scratch.y + Math.sin(i / 32 * Math.PI * 2) * 22 }
      renderer.lines(d, 33, 'strip', 0.1, 0.65, 0.3, 1)
      P.sample(rideOut.sT + rideOut.station, scratch)
      d[0] = scratch.x - 10; d[1] = scratch.y; d[2] = scratch.x + 10; d[3] = scratch.y; d[4] = scratch.x; d[5] = scratch.y - 10; d[6] = scratch.x; d[7] = scratch.y + 10
      renderer.lines(d, 4, 'lines', 0.8, 0.1, 0.8, 1)
    }
  }

  // The lure: a right press on empty paper (the feeding test, and not on a picture or on text). Its menu is suppressed.
  const onPaper = (event: MouseEvent): boolean => {
    if (!(event.target instanceof Element) || event.target.closest(NO_LURE) || !event.target.closest('main')) return false
    if (window.getSelection()?.toString()) return false
    const cr = canvas.getBoundingClientRect()
    if (event.clientX < cr.left || event.clientX > cr.right || event.clientY < cr.top || event.clientY > cr.bottom) return false
    // Loose text (a text node straight inside a box) under the pointer keeps its menu too.
    const caret = document.caretRangeFromPoint?.(event.clientX, event.clientY)
    if (caret && caret.startContainer.nodeType === 3) {
      const text = caret.startContainer as Text, range = document.createRange(), at = Math.min(caret.startOffset, Math.max(0, text.length - 1))
      range.setStart(text, at); range.setEnd(text, Math.min(text.length, at + 1))
      for (const box of range.getClientRects()) if (event.clientX >= box.left - 2 && event.clientX <= box.right + 2 && event.clientY >= box.top - 2 && event.clientY <= box.bottom + 2) return false
    }
    return true
  }
  // The preloader still covers the page: the paper takes no dots and the koi follows nothing else.
  const covered = (): boolean => preload.phase === 'load' || preload.phase === 'koi'
  const onPointerDown = (event: PointerEvent): void => {
    if (event.button !== 2 || event.pointerType === 'touch') return
    lurePaper = PATH_TUNING.lure && PATH_TUNING.mode !== 'spots' && !reduced && !!koi && active && !covered() && onPaper(event)
    if (!lurePaper) return
    lureOn = true; lureX = event.clientX; lureY = event.clientY
  }
  const onPointerUp = (event: PointerEvent): void => { if (event.button === 2 || (event.buttons & 2) === 0) lureOn = false }
  const onContextMenu = (event: MouseEvent): void => { if (lurePaper && (lureOn || event.button === 2)) event.preventDefault(); lurePaper = lureOn }
  const onLureEnd = (): void => { lureOn = false; lurePaper = false }
  // Tests: how deep the body reaches into the deepest text box (px, 0 when clear) and that box in space pixels.
  const overlap = (): { underBy: number; underBox: number[] | null } => {
    let by = 0, box: Box | null = null
    if (koi) for (let i = 0; i <= N; i++) {
      const x = koi.state.points[i * 2], y = koi.state.points[i * 2 + 1], r = bodyReach(i / N) * length
      for (const b of boxes) { const dx = x < b.l ? b.l - x : x > b.r ? x - b.r : 0, dy = y < b.t ? b.t - y : y > b.b ? y - b.b : 0, d = dx < r && dy < r ? r - Math.hypot(dx, dy) : 0; if (d > by) { by = d; box = b } }
    }
    return { underBy: Math.round(by), underBox: box ? [Math.round(box.l), Math.round(box.t), Math.round(box.r), Math.round(box.b)] : null }
  }

  const ripple = (x: number, y: number, r0: number, r1: number, dur: number, alpha: number, width: number, delay = 0): void => {
    if (!KOI_TUNING.ripples) return
    let slot = ripples[0]
    for (const r of ripples) { if (!r.live) { slot = r; break } if (r.t0 < slot.t0) slot = r }
    slot.live = true; slot.x = x; slot.y = y; slot.t0 = time + delay; slot.dur = dur / KOI_TUNING.rippleSpeed; slot.r0 = r0 * KOI_TUNING.rippleSize; slot.r1 = r1 * KOI_TUNING.rippleSize; slot.alpha = alpha * KOI_TUNING.rippleStrength; slot.width = width; slot.seed = (nextPellet * 0.37 + time * 1.618 + x * 0.013) % 1
  }

  /** Drop a dot at viewport coordinates. Returns false when the stage cannot take it. */
  function feed(clientX: number, clientY: number): boolean {
    if (!KOI_TUNING.feeding || reduced || destroyed || !active || covered()) return false
    const cr = canvas.getBoundingClientRect()
    if (clientX < cr.left || clientX > cr.right || clientY < cr.top || clientY > cr.bottom) return false
    const sr = space.getBoundingClientRect()
    if (pellets.length >= T.pelletMax) pellets.shift()
    const x = clientX - sr.left, y = clientY - sr.top
    // A dot may land before the koi is in: it waits, and the koi comes in for it.
    const L = length || wanted
    pellets.push({ id: nextPellet++, x, y, born: time, held: false })
    ripple(x, y, L * 0.02, L * 0.1, 1.7, 0.3, 1.3, 0.2)
    ripple(x, y, L * 0.02, L * 0.18, 2.5, 0.2, 1.1, 0.42)
    return true
  }

  const onClick = (event: MouseEvent): void => {
    if (event.button !== 0 || event.defaultPrevented || !(event.target instanceof Element)) return
    if (event.target.closest(NO_FEED)) return
    if (window.getSelection()?.toString()) return
    feed(event.clientX, event.clientY)
  }
  const onPointerMove = (event: PointerEvent): void => {
    if (event.pointerType === 'touch') return
    pointerX = event.clientX; pointerY = event.clientY
    if (!pointerSeen) { pointerLastX = pointerX; pointerLastY = pointerY }
    if (lureOn) { lureX = event.clientX; lureY = event.clientY; if ((event.buttons & 2) === 0) lureOn = false }
    pointerSeen = true; pointerFresh = true
  }
  const onPointerGone = (): void => { pointerSeen = false }

  // First visit: one dot a short swim ahead of the koi, on paper that would also take a click.
  const firstDot = (state: KoiState, sr: DOMRect, cr: DOMRect): void => {
    firstDotDone = true
    try { window.sessionStorage.setItem(FIRST_DOT_KEY, '1') } catch { /* private mode: the dot still drops once per page */ }
    const hx = state.points[0], hy = state.points[1]
    const insetX = cr.width * 0.1, insetY = cr.height * 0.14
    for (const turn of [0, 0.45, -0.45, 0.95, -0.95, 1.6, -1.6, 2.4, -2.4]) {
      const a = state.heading + turn
      const cx = hx + Math.cos(a) * length * T.firstFeedAhead + sr.left, cy = hy + Math.sin(a) * length * T.firstFeedAhead + sr.top
      if (cx < cr.left + insetX || cx > cr.right - insetX || cy < cr.top + insetY || cy > cr.bottom - insetY) continue
      const under = document.elementFromPoint(cx, cy)
      if (!under || under.closest(NO_FEED)) continue
      feed(cx, cy)
      return
    }
  }

  // Reduced motion: a pose taken from the engine itself, swum calm toward a point and frozen mid-curve.
  const stillLocal = (): { local: Float32Array; localChain: Float32Array; heading: number } => {
    const k = createKoi({ length: 1000, segments: N, seed: 5 }, { x: -700, y: 330 }, -0.05)
    const still: KoiInput = { dt: 1 / 60, target: { x: 260, y: -40 }, loiter: 80, view: { x: -1e5, y: -1e5, w: 2e5, h: 2e5 }, pointer: null, pellets: [], obstacles: [], calm: true }
    for (let i = 0; i < 170; i++) k.step(still)
    const local = new Float32Array(k.state.points), localChain = new Float32Array(k.state.chain)
    const mid = Math.round(N * 0.42) * 2, mx = local[mid], my = local[mid + 1]
    for (let i = 0; i <= N; i++) for (const a of [local, localChain]) { a[i * 2] = (a[i * 2] - mx) / 1000; a[i * 2 + 1] = (a[i * 2 + 1] - my) / 1000 }
    return { local, localChain, heading: k.state.heading }
  }
  let stillShape: { local: Float32Array; localChain: Float32Array; heading: number } | null = null
  const makeStill = (el: object | null): Still => {
    stillShape ??= stillLocal()
    return { mesh: createKoiMesh(rig), pose: { points: new Float32Array(2 * (N + 1)), chain: new Float32Array(2 * (N + 1)), segments: N, length: 1, finL: 1, finR: 1, heading: stillShape.heading }, local: stillShape.local, localChain: stillShape.localChain, x: 0, y: 0, alpha: 0, anchor: el, turn: 0, time: stills.length ? stills[0].time : 0 }
  }
  // The swimming koi as it is in this frame, held: what a pause starts from.
  const freeze = (state: KoiState): Still => {
    const local = new Float32Array(state.points), localChain = new Float32Array(state.chain)
    for (const a of [local, localChain]) for (let i = 0; i < a.length; i++) a[i] /= length
    return { mesh, pose: { points: new Float32Array(2 * (N + 1)), chain: new Float32Array(2 * (N + 1)), segments: N, length, finL: state.finL, finR: state.finR, heading: state.heading }, local, localChain, x: 0, y: 0, alpha: 1, anchor: {}, turn: 0, time }
  }
  const drawStill = (s: Still): void => {
    const cos = Math.cos(s.turn), sin = Math.sin(s.turn)
    for (let j = 0; j <= N; j++) {
      const lx = s.local[j * 2], ly = s.local[j * 2 + 1], cx = s.localChain[j * 2], cy = s.localChain[j * 2 + 1]
      s.pose.points[j * 2] = s.x + (lx * cos - ly * sin) * s.pose.length; s.pose.points[j * 2 + 1] = s.y + (lx * sin + ly * cos) * s.pose.length
      s.pose.chain[j * 2] = s.x + (cx * cos - cy * sin) * s.pose.length; s.pose.chain[j * 2 + 1] = s.y + (cx * sin + cy * cos) * s.pose.length
    }
    s.mesh.update(s.pose, 0, s.time)
    renderer?.drawFish(s.mesh, s.alpha * s.alpha * (3 - 2 * s.alpha), 1, 1)
  }

  // The end of a frame: everything has been read, so the plates' states may be written.
  const finish = (started: number, dt: number): void => {
    ink.commit()
    const spent = performance.now() - started
    perf.ms += (spent - perf.ms) * 0.05; perf.max = Math.max(perf.max * 0.995, spent); perf.frame += (dt * 1000 - perf.frame) * 0.05
    api.afterFrame?.(canvas)
  }

  // Marks: rings first, then dots, so a dot sits on its own ripple.
  const buildMarks = (ox: number, oy: number, size: number, headX: number, headY: number): number => {
    const marks = renderer ? renderer.markData : null
    if (!marks) return 0
    let markCount = 0
    for (const r of ripples) {
      if (!r.live || !KOI_TUNING.ripples) continue
      const p = (time - r.t0) / r.dur
      if (p >= 1) { r.live = false; continue }
      if (p < 0 || markCount >= MAX_MARKS) continue
      const radius = r.r0 + (r.r1 - r.r0) * (1 - Math.pow(1 - p, 2.4)), o = markCount++ * 8
      marks[o] = r.x + ox; marks[o + 1] = r.y + oy; marks[o + 2] = radius + r.width + 4; marks[o + 3] = 0
      marks[o + 4] = radius; marks[o + 5] = r.alpha * Math.pow(1 - p, 1.5) * smooth(0, 0.1, p); marks[o + 6] = r.seed; marks[o + 7] = r.width
    }
    const dot = clamp(size * T.dotRadius, 4.5, 9)
    for (const p of pellets) {
      if (markCount >= MAX_MARKS) break
      const age = time - p.born, land = smooth(0, p.held ? 0.34 : 0.26, age), o = markCount++ * 8
      const radius = dot * (p.held ? T.preDot : 1) * (1 + 1.5 * (1 - land) * (1 - land)) * (1 + 0.035 * Math.sin(time * 2.1 + p.id * 1.7))
      marks[o] = p.x + ox; marks[o + 1] = p.y + oy; marks[o + 2] = radius * 2.2; marks[o + 3] = 1
      marks[o + 4] = radius; marks[o + 5] = land * (p.held ? 1 : 1 - smooth(T.pelletLife - 1.2, T.pelletLife, age)); marks[o + 6] = (p.id * 0.618) % 1; marks[o + 7] = 0
    }
    for (let i = eaten.length - 1; i >= 0; i--) {
      const e = eaten[i], p = (time - e.t0) / 0.2
      if (p >= 1) { eaten.splice(i, 1); continue }
      if (markCount >= MAX_MARKS) break
      const k = p * p, o = markCount++ * 8, radius = dot * e.size * (1 - 0.85 * k)
      marks[o] = e.x + (headX - e.x) * k + ox; marks[o + 1] = e.y + (headY - e.y) * k + oy; marks[o + 2] = radius * 2.2; marks[o + 3] = 1
      marks[o + 4] = radius; marks[o + 5] = 1 - k * 0.5; marks[o + 6] = 0.3; marks[o + 7] = 0
    }
    return markCount
  }

  function frame(now: number): void {
    const started = performance.now()
    const dt = (last ? clamp((now - last) / 1000, 0, 0.1) : 0) * api.rate
    last = now
    if (!renderer || renderer.isLost()) return
    if (--scanIn <= 0) { scan(); scanIn = 20 }
    if (!active) return
    const cr = canvas.getBoundingClientRect()
    if (cr.width < 2 || cr.height < 2) return
    // A canvas laid out far larger than the window (the sheet between its sideways and stacked layouts) waits a frame.
    if (cr.width > window.innerWidth * 1.5 + 2 || cr.height > window.innerHeight * 1.5 + 2) { if (process.env.NODE_ENV !== 'production' && !warnedHuge) { warnedHuge = true; console.warn(`koi: canvas laid out at ${Math.round(cr.width)}x${Math.round(cr.height)}, larger than the window; frame skipped`) } return }
    if (!space.isConnected) scan()
    const sr = space.getBoundingClientRect()
    const ox = sr.left - cr.left, oy = sr.top - cr.top
    const vw = root.clientWidth / 100
    const midX = cr.width / 2, midY = cr.height / 2
    time += dt
    const pre = preload.phase
    inkFrame.dt = dt; inkFrame.now = time; inkFrame.canvas = cr; inkFrame.space = sr; inkFrame.spaceElement = space; inkFrame.reduced = reduced; inkFrame.hold = preload.hold
    if (!compiled) { try { compiled = renderer.compiled() } catch (error) { console.error(error); turnOff(); sync(); return } }
    inkFrame.live = compiled; inkFrame.dpr = Math.min(window.devicePixelRatio || 1, T.dprMax)
    ink.update(inkFrame)
    if (!compiled) { ink.commit(); return }
    if (pre !== 'off') { const on = ink.screen(), stage = preload.stage; stage.frames++; stage.mark = !!preload.mark && ink.drawable(preload.mark); stage.koi = renderer.isReady(); stage.ready = on.ready; stage.total = on.total }

    const phone = !desktopQuery.matches
    // Text boxes near the view, as rectangles in the space.
    boxes.length = 0
    const reach = Math.max(length, 200)
    if (KOI_TUNING.avoidText) {
      avoidBoxes.update(sr)
      const l = -ox - reach, r = -ox + cr.width + reach, t = -oy - reach, b = -oy + cr.height + reach
      for (const box of avoidBoxes.list) if (box.r > box.l && box.b > box.t && box.r >= l && box.l <= r && box.b >= t && box.t <= b) boxes.push(box)
    }

    // Night boxes in canvas pixels.
    view.nightCount = 0
    // A night ground plate paints the mask itself, so the boxes stand down.
    for (const el of ink.hasNight ? [] : nights) {
      const r = el.getBoundingClientRect()
      if (r.width === 0 || r.right < cr.left - 400 || r.left > cr.right + 400 || r.bottom < cr.top - 400 || r.top > cr.bottom + 400) continue
      const i = view.nightCount++
      view.nights[i * 4] = r.left - cr.left; view.nights[i * 4 + 1] = r.top - cr.top; view.nights[i * 4 + 2] = r.right - cr.left; view.nights[i * 4 + 3] = r.bottom - cr.top
      view.feathers[i] = (parseFloat(el.dataset.koiNightFeather ?? '') || T.featherVw) * vw
    }
    view.width = cr.width; view.height = cr.height; view.originX = ox; view.originY = oy
    const dpr = Math.min(window.devicePixelRatio || 1, T.dprMax)
    // Path mode: the page's path and the scroll position along its axis. Without a path here the spots run.
    const axisX = sr.width > cr.width * 1.2 && sr.height < cr.height * 1.5
    const u = axisX ? -ox : -oy
    const pathMode = PATH_TUNING.mode !== 'spots' && preparePath(cr, sr, axisX, phone, vw, u)
    if (pathMode !== wasPath) { wasPath = pathMode; if (pathMode) ride.rejoin(); else { manners.reset(); lureOn = false } }
    const P = pathMode ? koiPath : null
    // Spots: every anchor with its place in the space. Without any, the middle of the view stands in. A path needs none of them.
    spots.length = 0
    if (!P) {
      anchorBoxes.update(sr)
      for (const a of anchorBoxes.list) {
        const m = metas.get(a.el)
        if (!m || a.r === a.l && a.b === a.t) continue
        const s = spotPool[spots.length] ?? (spotPool[spots.length] = { key: a.el, x: 0, y: 0, size: 0, loiter: 0, weight: 1, heading: null, hold: false, inView: false, centre: 0 })
        s.x = (a.l + a.r) / 2; s.y = (a.t + a.b) / 2
        const cx = s.x + ox, cy = s.y + oy
        s.key = a.el; s.size = clamp((phone ? m.sizePhone : m.size) * vw * KOI_TUNING.size, 40, 4000); s.loiter = m.loiter * vw * KOI_TUNING.loiter; s.weight = m.weight; s.heading = m.heading; s.hold = m.hold
        s.inView = cx > cr.width * 0.03 && cx < cr.width * 0.97 && cy > cr.height * 0.03 && cy < cr.height * 0.97
        s.centre = Math.hypot(cx - midX, cy - midY)
        spots.push(s)
      }
    }
    if (!spots.length) {
      if (!virtualSet || Math.hypot(virtual.x - (midX - ox), virtual.y - (midY - oy)) > 0.25 * Math.min(cr.width, cr.height)) { virtual.x = midX - ox; virtual.y = midY - oy; virtualSet = true }
      virtual.size = clamp((phone ? T.sizePhoneVw : T.sizeVw) * vw * KOI_TUNING.size, 40, 4000); virtual.loiter = M.loiterVw * vw * KOI_TUNING.loiter
      virtual.centre = Math.hypot(virtual.x + ox - midX, virtual.y + oy - midY)
      spots.push(virtual)
    }
    if (scanned && process.env.NODE_ENV !== 'production' && time > 1 && !wasPath) {
      scanned = false
      for (const s of spots) for (const b of boxes) if (!warned.has(s.key) && s.x > b.l && s.x < b.r && s.y > b.t && s.y < b.b) { warned.add(s.key); console.warn('koi: this [data-koi-anchor] sits inside a [data-koi-avoid] box, so the koi cannot rest on it', s.key) }
    }

    if (reduced) {
      // A still painting: at the path place for this scroll (moved with a cross-fade once the scroll settles somewhere
      // else), or at the spot nearest the centre (a hold spot in view first). Its body's middle sits on a spot.
      let follow: Spot | null = null
      if (P) {
        settleFor = Math.abs(u - settleU) < 0.5 ? settleFor + dt : 0
        settleU = u
        const sT = P.target(u)
        if (!stills.length || stills[stills.length - 1].anchor !== anchor || settleFor > 0.25 && Math.abs(sT - stillS) > 2) {
          stillS = sT
          const size = P.sizeAt(sT), viewBox = { x: -ox, y: -oy, w: cr.width, h: cr.height }
          let at = sT
          for (let k = 0; k < 200; k++) { const c = sT + (k % 2 ? -1 : 1) * Math.ceil(k / 2) * 0.05 * size; if (Math.abs(c - sT) > PATH_TUNING.avoidWindow * P.view) continue; if (bodyCost(P, c, 1, size, boxes, viewBox, PATH_TUNING.avoidPad, scratch) === 0) { at = c; break } }
          P.sample(at, scratch)
          anchor = {}
          const still = makeStill(anchor), turn = Math.atan2(scratch.ty, scratch.tx) - still.pose.heading, cos = Math.cos(turn), sin = Math.sin(turn)
          still.turn = turn; still.pose.length = size
          still.x = scratch.x - (still.local[0] * cos - still.local[1] * sin) * size; still.y = scratch.y - (still.local[0] * sin + still.local[1] * cos) * size
          stills.push(still); if (stills.length > 2) stills.shift()
        }
      } else {
        let best = spots[0], kept: Spot | null = null
        for (const s of spots) { const opens = s.hold && s.inView, opened = best.hold && best.inView; if (opens !== opened ? opens : s.centre < best.centre) best = s; if (s.key === anchor) kept = s }
        if (kept && best !== kept && !(best.hold && best.inView) && best.centre > kept.centre * T.anchorHysteresis) best = kept
        anchor = best.key; follow = best
        if (!stills.length || stills[stills.length - 1].anchor !== anchor) { stills.push(makeStill(anchor)); if (stills.length > 2) stills.shift() }
      }
      view.time = stills[0].time
      const k = dt / T.fadeSeconds
      renderer.begin(view, dpr)
      ink.mask(); ink.draw('under')
      for (let i = 0; i < stills.length; i++) {
        const s = stills[i], current = i === stills.length - 1
        s.alpha = clamp(s.alpha + (current ? k : -k), 0, 1)
        if (current && follow) { s.x = follow.x; s.y = follow.y; s.pose.length = follow.size }
        drawStill(s)
      }
      if (stills.length > 1 && stills[0].alpha <= 0) stills.shift()
      ink.draw('over')
      length = stills[stills.length - 1].pose.length
      finish(started, dt)
      return
    }
    view.time = time

    // The page moved under the canvas: carry the wash with it and let the target lead the scroll.
    const shiftX = hasOrigin ? ox - prevOx : 0, shiftY = hasOrigin ? oy - prevOy : 0
    prevOx = ox; prevOy = oy; hasOrigin = true

    // Manners (spots): the spot and the pose that keeps the body off the text. Path mode: the size at the koi's place.
    let m: ReturnType<typeof manners.update> | null = null
    if (!P) {
      const mi = mannersInput
      mi.dt = dt; mi.viewX = -ox; mi.viewY = -oy; mi.viewW = cr.width; mi.viewH = cr.height; mi.scrolled = Math.abs(shiftX) / cr.width + Math.abs(shiftY) / cr.height; mi.state = koi ? koi.state : null; mi.length = length; mi.busy = pellets.length > 0
      m = mannersOut = manners.update(mi)
      wanted = m.size || spots[0].size
      if (process.env.NODE_ENV !== 'production' && m.spot && m.arrived && !m.clear && !warned.has(m.spot.key)) { warned.add(m.spot.key); console.warn('koi: no rest pose clear of [data-koi-avoid] text at this anchor', m.spot.key) }
    } else wanted = rideOut ? rideOut.size : P.sizeAt(P.target(u))

    // The preloader's dot: dropped where the preloader says, kept until the koi eats it.
    // A load that shows the preloader has its own beginning: no automatic first dot after it.
    if (pre !== 'off') firstDotDone = true
    if (pre !== 'off' && preload.dot && !preDot && !preBitten) {
      const x = preload.dot.x - sr.left, y = preload.dot.y - sr.top, age = Math.min(2, (performance.now() - preload.dot.born) / 1000)
      preDot = nextPellet++
      pellets.push({ id: preDot, x, y, born: time - age, held: true })
      if (age < 0.3) { ripple(x, y, wanted * 0.02, wanted * 0.11, 1.8, 0.34, 1.4, 0.16); ripple(x, y, wanted * 0.02, wanted * 0.2, 2.7, 0.2, 1.1, 0.4) }
      preRingAt = time + T.preRing
    }
    const held = preDot ? pellets.find((p) => p.id === preDot) : undefined
    if (preDot && !held) preDot = 0
    else if (held && !covered()) { held.held = false; held.born = time - 0.5; preDot = 0 }
    else if (held && pre === 'load' && time > preRingAt) { preRingAt = time + T.preRing; ripple(held.x, held.y, wanted * 0.02, wanted * 0.17, 2.8, 0.17, 1.1) }

    const swim = renderer.isReady() && pre !== 'load'
    if (!swim) {
      // No koi yet (its textures are loading, or the preloader holds it back): the plates, and any dot that waits for it.
      if (pre === 'load') koi = null
      const count = buildMarks(ox, oy, wanted, 0, 0)
      renderer.begin(view, dpr)
      ink.mask()
      renderer.water(renderer.stampData, 0, shiftX, shiftY, dt)
      ink.draw('under')
      renderer.marks(renderer.markData, count)
      ink.draw('over')
      finish(started, dt)
      return
    }

    // Create the swimmer off the left edge (to the preloader's dot), along its path from outside the view, or ease its size.
    if (!koi) {
      length = wanted
      const dot = pre === 'koi' ? held : undefined
      let startX = -ox - length * 0.06, startY = dot ? dot.y + cr.height * 0.07 : m ? clamp(m.y + cr.height * 0.16, -oy + cr.height * 0.2, -oy + cr.height * 0.8) : -oy + cr.height / 2, startHeading = dot ? -0.1 : -0.22
      if (!dot && m && m.spot && (m.spot.hold || m.spot.heading !== null)) {
        // A spot with its own heading, or the page's opening spot: the koi comes in along the pose from the edge behind it.
        const cos = Math.cos(m.poseHeading), sin = Math.sin(m.poseHeading)
        const reachX = cos > 1e-3 ? (m.poseX + ox) / cos : cos < -1e-3 ? (m.poseX + ox - cr.width) / cos : Infinity, reachY = sin > 1e-3 ? (m.poseY + oy) / sin : sin < -1e-3 ? (m.poseY + oy - cr.height) / sin : Infinity
        const back = Math.max(0, Math.min(reachX, reachY)) + length * 0.06
        startX = m.poseX - cos * back; startY = m.poseY - sin * back; startHeading = m.poseHeading
      }
      koi = createKoi({ length, segments: N, seed: (Math.floor(performance.now()) % 9973) + 1 }, { x: startX, y: startY }, startHeading)
      if (dot) koi.state.speed = length * T.preSpeed
      mesh.reset(); hasTips = false; arrivedAt = -1; appear = 1
      ride = createRide(((Math.floor(performance.now()) % 6151) + 1) * 2246822519)
      if (P && !dot) ride.enter(-1)
    } else if (Math.abs(length - wanted) > 0.5) {
      length += (wanted - length) * (1 - Math.exp(-dt / T.sizeEase))
      koi.setLength(length)
    }

    input.dt = dt
    input.view.x = -ox; input.view.y = -oy; input.view.w = cr.width; input.view.h = cr.height
    input.pellets = pellets
    if (m) {
      if (dt > 0) {
        const cap = T.leadVw * vw, ease = 1 - Math.exp(-dt * 5)
        leadX += (clamp(-shiftX / dt * T.leadSeconds, -cap, cap) - leadX) * ease
        leadY += (clamp(-shiftY / dt * T.leadSeconds, -cap, cap) - leadY) * ease
      }
      input.target.x = m.x + leadX; input.target.y = m.y + leadY
      // While it travels the disc is tight, so the koi comes to rest on its pose and not on a rim.
      input.loiter = koi.state.mode === 'travel' ? m.disc : m.loiter
      input.rest = m.rest; input.straighten = m.straighten; input.drive = null; input.cap = 0
    } else if (P) {
      // The path decides: drive the head along the curve, or let the swimmer steer (a dot, the lure, the way back).
      let seen = false
      for (const p of pellets) if (p.x >= -ox && p.x <= -ox + cr.width && p.y >= -oy && p.y <= -oy + cr.height) { seen = true; break }
      const luring = lureOn && PATH_TUNING.lure
      if (luring) { lurePoint.x = lureX - sr.left; lurePoint.y = lureY - sr.top }
      rideInput.dt = dt; rideInput.path = P; rideInput.u = u; rideInput.view = input.view; rideInput.boxes = boxes; rideInput.state = koi.state; rideInput.length = length
      rideInput.excursion = luring ? 'lure' : seen ? 'feed' : null; rideInput.lure = luring ? lurePoint : null
      const r = rideOut = ride.update(rideInput)
      if (r.place) { koi.place(r.place.x, r.place.y, r.place.heading); mesh.reset(); hasTips = false }
      input.drive = r.drive; input.target.x = r.target.x; input.target.y = r.target.y; input.loiter = r.drive ? 0 : r.loiter; input.cap = r.cap
      input.rest = null; input.straighten = r.mode === 'free' ? 0.6 : 0
      if (luring) input.pellets = noPellets
    }
    if (pointerSeen && fineQuery.matches && dt > 0 && !covered()) {
      const k = pointerFresh ? 0.6 : 0.35
      pointer.vx += ((pointerX - pointerLastX) / dt - pointer.vx) * k; pointer.vy += ((pointerY - pointerLastY) / dt - pointer.vy) * k
      pointerLastX = pointerX; pointerLastY = pointerY; pointerFresh = false
      pointer.x = pointerX - sr.left; pointer.y = pointerY - sr.top
      input.pointer = pointer
    } else input.pointer = null

    const state = koi.step(input)
    for (const e of state.events) {
      if (e.type === 'beat') {
        const gap = T.beatGapSlow + (T.beatGapFast - T.beatGapSlow) * smooth(T.beatMin, 0.9, e.strength)
        if (e.strength >= T.beatMin && time - lastBeatRing > gap) { lastBeatRing = time; ripple(hasTips ? mesh.tips[2] : e.x, hasTips ? mesh.tips[3] : e.y, length * 0.02, length * (0.07 + 0.11 * e.strength), 1.7 + e.strength, 0.05 + 0.13 * e.strength, 1) }
      } else if (e.type === 'eat') {
        const i = pellets.findIndex((p) => p.id === e.id)
        const first = i >= 0 && pellets[i].held
        if (i >= 0) pellets.splice(i, 1)
        eaten.push({ x: e.x, y: e.y, t0: time, size: first ? T.preDot : 1 })
        ripple(e.x, e.y, length * 0.015, length * 0.085, 1.1, 0.3, 1.3)
        if (first) {
          // The bite that opens the page: two wide rings, the page is told, and the koi leaves for its first spot (or its path).
          ripple(e.x, e.y, length * 0.03, length * 0.3, 2.2, 0.26, 1.5, 0.05); ripple(e.x, e.y, length * 0.03, length * 0.52, 3.2, 0.15, 1.2, 0.2)
          preDot = 0; preBitten = true; manners.reset()
          try { window.sessionStorage.setItem(FIRST_DOT_KEY, '1') } catch { /* private mode */ }
          preload.onBite?.()
        }
      } else if (e.type === 'dart') {
        ripple(e.x, e.y, length * 0.04, length * 0.2, 1.3, 0.24, 1.4)
        ripple(e.x, e.y, length * 0.03, length * 0.32, 1.9, 0.14, 1.1, 0.08)
      } else if (e.type === 'reenter') { mesh.reset(); hasTips = false }
    }
    for (let i = pellets.length - 1; i >= 0; i--) if (!pellets[i].held && time - pellets[i].born > T.pelletLife) pellets.splice(i, 1)
    if (arrivedAt < 0 && time > 0.6 && (P ? !!rideOut && rideOut.mode === 'ride' && rideOut.standby > 0.9 : state.mode === 'loiter')) arrivedAt = time
    if (query.get('koi') !== 'hidden' && KOI_TUNING.automaticDot && !firstDotDone && pre === 'off' && arrivedAt >= 0 && time - arrivedAt > T.firstFeedDelay && pellets.length === 0) firstDot(state, sr, cr)

    trace.steps = state.steps; trace.ox = ox; trace.oy = oy; trace.u = u; trace.mode = P && rideOut ? rideOut.mode : state.mode
    if (P && rideOut) { P.sample(rideOut.sT, scratch); trace.tx = scratch.x; trace.ty = scratch.y } else { trace.tx = input.target.x; trace.ty = input.target.y }

    pose.points = state.points; pose.chain = state.chain; pose.length = length; pose.finL = state.finL; pose.finR = state.finR; pose.heading = state.heading
    mesh.update(pose, dt, time)

    // Wash: the tail lobes stamp pale ink along the path they travelled this frame.
    stampCount = 0
    const stamps = renderer.stampData
    if (KOI_TUNING.wash && hasTips && dt > 0) {
      for (let p = 0; p < 3; p++) {
        const x0 = prevTips[p * 2], y0 = prevTips[p * 2 + 1], x1 = mesh.tips[p * 2], y1 = mesh.tips[p * 2 + 1]
        const dist = Math.hypot(x1 - x0, y1 - y0), speed = dist / (dt * length)
        // The middle of the fan lays a broad pale veil, the two lobes draw finer streaks inside it.
        const weight = smooth(T.washFrom, T.washTo, speed) * (p === 1 ? T.washVeil : 1)
        if (weight <= 0.001 || dist > length) continue
        // A dry brush skips: each lobe's streak swells and thins on its own slow rhythm.
        const skip = p === 1 ? 1 : 0.55 + 0.45 * Math.sin(time * (p ? 2.3 : 3.1) + p * 1.7) * Math.sin(time * 0.83 + p)
        const radius = length * (p === 1 ? T.washVeilRadius : T.washRadius * (0.6 + 0.8 * skip)), count = Math.min(10, Math.max(1, Math.ceil(dist / (radius * 0.45))))
        for (let i = 1; i <= count && stampCount < MAX_STAMPS; i++) {
          const f = i / count, o = stampCount++ * 4
          stamps[o] = x0 + (x1 - x0) * f + ox; stamps[o + 1] = y0 + (y1 - y0) * f + oy; stamps[o + 2] = radius
          stamps[o + 3] = weight * skip * T.washStrength * dist / count / radius
        }
      }
    }
    prevTips.set(mesh.tips); hasTips = true

    const markCount = buildMarks(ox, oy, length, state.points[0], state.points[1])

    // Depth: a fast koi sinks a little, smaller and paler.
    sink += (smooth(T.sinkFrom, T.sinkTo, state.speed / length) - sink) * (1 - Math.exp(-dt * 4))

    renderer.begin(view, dpr)
    ink.mask()
    renderer.water(stamps, stampCount, shiftX, shiftY, dt)
    ink.draw('under')
    renderer.marks(renderer.markData, markCount)
    // After a pause the held koi pales as the live one takes over from its place.
    if (appear < 1) appear = Math.min(1, appear + dt / T.fadeSeconds)
    for (let i = stills.length - 1; i >= 0; i--) { stills[i].alpha -= dt / T.fadeSeconds; if (stills[i].alpha <= 0) stills.splice(i, 1); else drawStill(stills[i]) }
    renderer.drawFish(mesh, appear * appear * (3 - 2 * appear), 1 - T.sinkScale * sink, 1 - T.sinkLight * sink)
    ink.draw('over')

    if (options.debug || KOI_TUNING.debug) {
      const d = debugBuffer
      renderer.wire(mesh)
      renderer.lines(state.chain, N + 1, 'strip', 0, 0.5, 1, 0.9)
      renderer.lines(state.points, N + 1, 'strip', 1, 0.6, 0.2, 0.7)
      renderer.lines(mesh.spine(), N + 1, 'strip', 1, 0.2, 0.2, 1)
      renderer.lines(mesh.spine(), N + 1, 'points', 1, 0.2, 0.2, 1)
      const tx = input.target.x, ty = input.target.y, ring = m ? m.rest ? m.rest.hold : m.disc : input.loiter
      d[0] = tx - 14; d[1] = ty; d[2] = tx + 14; d[3] = ty; d[4] = tx; d[5] = ty - 14; d[6] = tx; d[7] = ty + 14
      renderer.lines(d, 4, 'lines', 0.1, 0.6, 0.2, 1)
      for (let i = 0; i <= 64; i++) { d[i * 2] = tx + Math.cos(i / 64 * Math.PI * 2) * ring; d[i * 2 + 1] = ty + Math.sin(i / 64 * Math.PI * 2) * ring }
      renderer.lines(d, 65, 'strip', 0.1, 0.6, 0.2, 0.6)
      if (m && m.rest) { d[0] = tx; d[1] = ty; d[2] = tx - Math.cos(m.rest.heading) * length; d[3] = ty - Math.sin(m.rest.heading) * length; renderer.lines(d, 2, 'lines', 0.1, 0.6, 0.2, 0.8) }
      if (m) for (const s of spots) { d[0] = s.x - 8; d[1] = s.y - 8; d[2] = s.x + 8; d[3] = s.y + 8; d[4] = s.x - 8; d[5] = s.y + 8; d[6] = s.x + 8; d[7] = s.y - 8; renderer.lines(d, 4, 'lines', 0.9, 0.2, 0.2, s === m.spot ? 1 : 0.4) }
      for (const b of boxes) { d[0] = b.l; d[1] = b.t; d[2] = b.r; d[3] = b.t; d[4] = b.r; d[5] = b.b; d[6] = b.l; d[7] = b.b; d[8] = b.l; d[9] = b.t; renderer.lines(d, 5, 'strip', 0.7, 0.3, 0.9, 0.7) }
    }
    if (P && (options.debug || KOI_TUNING.debug || PATH_TUNING.debug)) drawPath(P, ox, oy, cr, u, axisX)

    finish(started, dt)
  }

  // Loop control: one callback on GSAP's ticker, which runs after Lenis has scrolled and the sheet has moved (ScrollRoot
  // registers first), so the koi is drawn against the page of this frame. Only while the tab is visible and the canvas on screen.
  let running = false, onScreen = true
  const tick = (): void => { frame(frameClock()) }
  const sync = (): void => {
    const run = !destroyed && onScreen && !document.hidden && root.dataset.koi !== 'off'
    if (run && !running) { last = 0; running = true; gsap.ticker.add(tick) }
    else if (!run && running) { running = false; gsap.ticker.remove(tick) }
  }
  const observer = new IntersectionObserver((entries) => { onScreen = entries[entries.length - 1].isIntersecting; sync() })
  observer.observe(canvas)

  // Context loss: wait for the browser to give it back, and give up after a few seconds.
  let lostTimer = 0
  const onLost = (event: Event): void => { event.preventDefault(); window.clearTimeout(lostTimer); lostTimer = window.setTimeout(() => { turnOff(); sync() }, 4000) }
  const onRestored = (): void => {
    window.clearTimeout(lostTimer)
    try { renderer = createRenderer(canvas, rig) } catch (error) { console.error(error); renderer = null }
    if (!renderer) { turnOff(); sync(); return }
    mesh = createKoiMesh(rig); stills = []; hasTips = false
    compiled = false
    ink.restore(renderer)
    if (active) loadTextures()
  }
  // Motion paused: the koi pales into its still pose at its place on the path. Played: it swims on from that pose.
  const offMotion = onMotion((still) => {
    if (still === reduced) return
    reduced = still
    if (still) {
      stills = koi && renderer?.isReady() ? [freeze(koi.state)] : []
      if (koi) mesh = createKoiMesh(rig)
      koi = null; anchor = null; settleFor = 0
    } else {
      const from = stills.pop()
      stills = from ? [from] : []
      if (from) {
        length = from.pose.length
        koi = createKoi({ length, segments: N, seed: (Math.floor(performance.now()) % 9973) + 1 }, { x: from.pose.points[0], y: from.pose.points[1] }, from.pose.heading + from.turn)
        mesh.reset(); appear = 0; arrivedAt = -1
        ride = createRide(((Math.floor(performance.now()) % 6151) + 1) * 2246822519)
      }
    }
    manners = createManners(7); rideOut = null; lureOn = false
    pellets.length = 0; eaten.length = 0; for (const r of ripples) r.live = false
    renderer?.clearWater(); hasOrigin = false; hasTips = false
  })

  canvas.addEventListener('webglcontextlost', onLost)
  canvas.addEventListener('webglcontextrestored', onRestored)
  document.addEventListener('visibilitychange', sync)
  document.addEventListener('click', onClick)
  window.addEventListener('pointermove', onPointerMove, { passive: true })
  window.addEventListener('pointerdown', onPointerDown, { passive: true })
  window.addEventListener('pointerup', onPointerUp, { passive: true })
  window.addEventListener('pointercancel', onLureEnd, { passive: true })
  window.addEventListener('blur', onLureEnd)
  document.addEventListener('contextmenu', onContextMenu)
  root.addEventListener('pointerleave', onPointerGone)
  window.addEventListener('blur', onPointerGone)

  const api: KoiApi = {
    feed,
    get state() { return koi ? koi.state : null },
    perf,
    get info() { return { length, pellets: pellets.length, reduced, anchors: anchors.length, nights: view.nightCount, target: [input.target.x, input.target.y], loiter: input.loiter, view: [input.view.x, input.view.y, input.view.w, input.view.h], spot: mannersOut?.spot ? anchors.indexOf(mannersOut.spot.key as HTMLElement) : -1, resting: !!koi?.state.resting, arrived: !!mannersOut?.arrived, holding: !!mannersOut?.holding, boxes: boxes.length, mode: (wasPath ? 'path' : 'spots') as 'path' | 'spots', path: koiPath ? { points: koiPath.points.length, total: koiPath.total, minRadius: koiPath.minRadius, minRadiusBL: koiPath.minRadiusBL, monotonic: koiPath.monotonic, axis: koiPath.axis, auto: pathAuto } : null, ride: wasPath && rideOut ? { mode: rideOut.mode, s: rideOut.s, sT: rideOut.sT, standby: rideOut.standby, dir: rideOut.dir, station: rideOut.station } : null, under: !!koi && boxes.length > 0 && bodyUnder(koi.state.points, N, length, boxes), lure: lureOn, ...overlap() } },
    frame: trace,
    hop(index) { if (anchors[index]) manners.go(anchors[index]) },
    scatter() { if (koi && !reduced) { koi.scatter(); ripple(koi.state.points[0], koi.state.points[1], length * 0.04, length * 0.2, 1.3, 0.24, 1.4) } },
    home() { const hold = anchors.find((el) => el.hasAttribute('data-koi-hold')); if (hold) manners.go(hold); else manners.reset() },
    afterFrame: null,
    rate: 1,
  }
  if (process.env.NODE_ENV !== 'production') window.__tune = { ink: INK_TUNING, gpu: INK_GPU, koi: KOI_TUNING, stage: STAGE_TUNING, path: PATH_TUNING, scroll: SCROLL_TUNING, night: NIGHT_TUNING, preloader: PRELOAD_TUNING, lenis: getLenis, refreshScroll: refreshScrollTuning, refreshPreloader() { window.dispatchEvent(new Event('nijimi:preload-tuning')) } }
  sync()

  return {
    ink,
    destroy(): void {
      destroyed = true
      ink.destroy()
      sync()
      window.clearTimeout(lostTimer)
      observer.disconnect()
      canvas.removeEventListener('webglcontextlost', onLost)
      canvas.removeEventListener('webglcontextrestored', onRestored)
      document.removeEventListener('visibilitychange', sync)
      document.removeEventListener('click', onClick)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', onLureEnd)
      window.removeEventListener('blur', onLureEnd)
      document.removeEventListener('contextmenu', onContextMenu)
      root.removeEventListener('pointerleave', onPointerGone)
      window.removeEventListener('blur', onPointerGone)
      offMotion()
      if (window.__koi === api) { delete window.__koi; delete window.__ink }
      delete root.dataset.koi; delete root.dataset.ink
    },
  }
}
