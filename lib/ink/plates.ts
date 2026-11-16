import type { KoiRenderer, Program } from '@/lib/koi/renderer'
import { PLATE_FS, PLATE_VS } from './shaders'
import { INK_TUNING, type InkKind, type KindTuning } from './tuning'

/** The DOM media a bleed plate reveals, set by `InkPlate` for its box. */
export const plateMedia = new WeakMap<Element, HTMLVideoElement | HTMLImageElement>()

/** What the stage hands the plates every frame. Rectangles are viewport rectangles of the canvas and the koi space. `hold` keeps every plate outside `[data-ink-preload]` at 0. */
export type InkFrame = { dt: number; now: number; canvas: DOMRect; space: DOMRect; spaceElement: Element | null; reduced: boolean; hold: boolean }

/** One line per plate for tests and the lab. */
export type PlateInfo = { id: string; kind: InkKind; reveal: string; progress: number; target: number; wet: number; visible: boolean; ready: boolean; box: number[] }

/** What `window.__ink` exposes for tests and the lab. */
export type InkApi = { pin(progress: number | null): void; readonly plates: PlateInfo[]; readonly textures: number; readonly uploads: number }

declare global {
  interface Window { __ink?: InkApi }
}

type Tex = { url: string; texture: WebGLTexture | null; w: number; h: number; refs: number; state: 'loading' | 'ready' | 'failed'; grey: boolean; bitmap: ImageBitmap | null }
type Media = { el: HTMLVideoElement | HTMLImageElement; texture: WebGLTexture | null; w: number; h: number; ready: boolean; dirty: boolean; live: boolean; src: string; watching: boolean; poster: boolean }
type Plate = {
  el: HTMLElement; id: string; kind: InkKind; tune: KindTuning; layer: 'under' | 'over'; reveal: 'enter' | 'load' | 'manual' | 'none'
  cover: boolean; fx: number; fy: number; density: number; vermilion: number; flipX: number; flipY: number; cos: number; sin: number; quarter: number; night: boolean; backing: number
  inkUrl: string; arrivalUrl: string; pw: number; ph: number; from: number; to: number; delay: number; duration: number; axis: string
  x: number; y: number; w: number; h: number; hot: number; proof: number; ox: number; oy: number
  target: number; p: number; wet: number; seen: boolean; started: number; state: string
  near: boolean; visible: boolean; ink: Tex | null; arrival: Tex | null; media: Media | null
  exempt: boolean; held: boolean; ramp: number; soak: number
}

const KINDS: InkKind[] = ['kanji', 'inscription', 'stamp', 'painting', 'texture', 'ground', 'bleed']
const WATCHED = ['data-ink-plate', 'data-ink-src', 'data-ink-arrival', 'data-ink-kind', 'data-ink-layer', 'data-ink-reveal', 'data-ink-fit', 'data-ink-focus', 'data-ink-tone', 'data-ink-flip', 'data-ink-rotate', 'data-ink-night', 'data-ink-backing', 'data-ink-window', 'data-ink-delay', 'data-ink-duration', 'data-ink-media-on', 'data-ink-axis', 'data-ink-size']
const clamp = (x: number, a: number, b: number): number => Math.max(a, Math.min(b, x))
const num = (value: string | undefined, fallback: number): number => { const n = parseFloat(value ?? ''); return Number.isFinite(n) ? n : fallback }

/** Ink plates on the koi's canvas: finds the boxes, measures them, runs each reveal and draws the two layers and the night mask. */
export function createInk(canvas: HTMLCanvasElement, first: KoiRenderer) {
  const T = INK_TUNING
  let renderer = first
  let gl = renderer.gl
  let program: Program = renderer.link(PLATE_VS, PLATE_FS)
  let maxSize = gl.getParameter(gl.MAX_TEXTURE_SIZE) as number
  let destroyed = false, dirty = true, pin: number | null = null, debug = false
  let plates: Plate[] = []
  const byElement = new Map<Element, Plate>()
  const textures = new Map<string, Tex>()
  const pending: Tex[] = []
  let uploads = 0, cursor = 0, frames = 0
  let hasNight = false
  let frame: InkFrame | null = null
  let spaceElement: Element | null = null
  // A stand-in so no sampler is ever left without a texture.
  const makeDummy = (): WebGLTexture => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); return t }
  let dummy = makeDummy()

  // Textures: shared by url, counted, uploaded one per frame so a busy panel never drops a frame on decode.
  const acquire = (url: string, grey: boolean, pw: number, ph: number): Tex => {
    let t = textures.get(url)
    if (t) { t.refs++; return t }
    t = { url, texture: null, w: 1, h: 1, refs: 1, state: 'loading', grey, bitmap: null }
    textures.set(url, t)
    const entry = t
    const cap = Math.min(maxSize, Math.max(window.innerWidth, window.innerHeight) < 1000 ? T.maxTexturePhone : T.maxTexture)
    const scale = !grey && pw > 0 && Math.max(pw, ph) > cap ? cap / Math.max(pw, ph) : 1
    const options: ImageBitmapOptions = { premultiplyAlpha: grey ? 'none' : 'premultiply', colorSpaceConversion: 'none' }
    if (scale < 1) { options.resizeWidth = Math.round(pw * scale); options.resizeHeight = Math.round(ph * scale); options.resizeQuality = 'high' }
    fetch(url)
      .then((response) => { if (!response.ok) throw new Error(`ink: ${url} ${response.status}`); return response.blob() })
      .then((blob) => createImageBitmap(blob, options))
      .then((bitmap) => { if (destroyed || entry.refs <= 0) { bitmap.close(); return } entry.bitmap = bitmap; pending.push(entry) })
      .catch((error: unknown) => { entry.state = 'failed'; if (!destroyed) console.error(error) })
    return t
  }
  const release = (t: Tex | null): void => {
    if (!t || --t.refs > 0) return
    if (t.texture) gl.deleteTexture(t.texture)
    t.bitmap?.close(); t.bitmap = null; t.texture = null
    textures.delete(t.url)
  }
  const upload = (t: Tex): void => {
    if (!t.bitmap || t.refs <= 0 || gl.isContextLost()) return
    const texture = gl.createTexture()
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE)
    if (t.grey) gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, t.bitmap)
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, t.bitmap)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    t.w = t.bitmap.width; t.h = t.bitmap.height; t.texture = texture; t.state = 'ready'
    t.bitmap.close(); t.bitmap = null; uploads++
  }

  // Media: the page's own <video> or <img>, copied into a texture only while its plate is on screen.
  const mediaTexture = (): WebGLTexture => {
    const texture = gl.createTexture()
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    return texture
  }
  const copyMedia = (m: Media, source: TexImageSource, w: number, h: number): void => {
    m.texture ??= mediaTexture()
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, m.texture)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
    try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source); m.w = w; m.h = h; m.ready = true; uploads++ } catch (error) { console.error(error) }
  }
  const watch = (m: Media): void => {
    const video = m.el
    if (m.watching || !(video instanceof HTMLVideoElement) || !('requestVideoFrameCallback' in video)) return
    m.watching = true
    video.requestVideoFrameCallback(() => { m.watching = false; m.dirty = true })
  }
  const syncMedia = (plate: Plate): void => {
    const m = plate.media
    if (!m) return
    const el = m.el
    if (el instanceof HTMLVideoElement) {
      const has = el.readyState >= 2 && el.videoWidth > 0
      if (has && (m.dirty || !m.live)) { copyMedia(m, el, el.videoWidth, el.videoHeight); m.live = true; m.dirty = false }
      else if (!has && !m.ready && !m.poster && el.poster) {
        // No frame yet: the poster stands in.
        m.poster = true
        fetch(el.poster).then((r) => r.blob()).then((b) => createImageBitmap(b)).then((bitmap) => { if (!destroyed && !m.live && plate.media === m) copyMedia(m, bitmap, bitmap.width, bitmap.height); bitmap.close() }).catch(() => { /* the video frame will follow */ })
      }
      if (has) { if ('requestVideoFrameCallback' in el) watch(m); else m.dirty = !(el as HTMLVideoElement).paused }
    } else if (el.complete && el.naturalWidth > 0 && (!m.ready || m.src !== el.currentSrc)) { m.src = el.currentSrc; copyMedia(m, el, el.naturalWidth, el.naturalHeight) }
  }
  const dropMedia = (m: Media | null): void => { if (m?.texture) gl.deleteTexture(m.texture); if (m) { m.texture = null; m.ready = false; m.live = false; m.poster = false } }

  // Plates: read from the DOM. Everything the stage needs is on the box as data attributes.
  const parse = (el: HTMLElement, old: Plate | undefined): Plate => {
    const d = el.dataset
    const kind = KINDS.includes(d.inkKind as InkKind) ? (d.inkKind as InkKind) : 'painting'
    const focus = (d.inkFocus ?? '').split(/[\s,]+/), span = (d.inkWindow ?? '').split(/[\s,]+/), size = (d.inkSize ?? '').split(/[\s,]+/)
    // A quarter turn happens inside the box. Any other angle turns the box about its centre.
    const degrees = num(d.inkRotate, 0), quarter = Math.abs(degrees / 90 - Math.round(degrees / 90)) < 1e-4 ? ((Math.round(degrees / 90) % 4) + 4) % 4 : -1
    const turn = quarter >= 0 ? 0 : degrees * Math.PI / 180
    const reveal = d.inkReveal === 'load' || d.inkReveal === 'manual' || d.inkReveal === 'none' ? d.inkReveal : 'enter'
    const plate: Plate = {
      el, id: d.inkPlate ?? '', kind, tune: T.kinds[kind], layer: d.inkLayer === 'under' ? 'under' : 'over', reveal,
      cover: d.inkFit === 'cover', fx: clamp(num(focus[0], 0.5), 0, 1), fy: clamp(num(focus[1], 0.5), 0, 1),
      density: d.inkTone === 'soft' ? T.softDensity : 1, vermilion: d.inkTone === 'vermilion' ? 1 : 0,
      flipX: d.inkFlip?.includes('x') ? 1 : 0, flipY: d.inkFlip?.includes('y') ? 1 : 0, cos: Math.cos(turn), sin: Math.sin(turn), quarter: Math.max(0, quarter), night: d.inkNight !== undefined, backing: d.inkBacking === undefined ? 0 : d.inkBacking === 'shape' ? 2 : 1,
      inkUrl: d.inkSrc ?? '', arrivalUrl: d.inkArrival ?? '', pw: num(size[0], 0), ph: num(size[1], 0),
      from: num(span[0], T.enterFrom), to: num(span[1], T.enterTo), delay: num(d.inkDelay, 0), duration: num(d.inkDuration, T.loadSeconds), axis: el.closest<HTMLElement>('[data-ink-axis]')?.dataset.inkAxis ?? '',
      x: old?.x ?? 0, y: old?.y ?? 0, w: old?.w ?? 0, h: old?.h ?? 0, hot: old?.hot ?? 0, proof: 0, ox: 0, oy: 0,
      target: old?.target ?? 0, p: old?.p ?? 0, wet: old?.wet ?? 0, seen: old?.seen ?? false, started: old?.started ?? -1, state: old?.state ?? '',
      near: false, visible: false, ink: null, arrival: null, media: null,
      exempt: !!el.closest('[data-ink-preload]'), held: old?.held ?? false, ramp: old?.ramp ?? 0, soak: old?.soak ?? 0,
    }
    // Keep what is already loaded when the files did not change.
    if (old && old.inkUrl === plate.inkUrl && old.arrivalUrl === plate.arrivalUrl) { plate.ink = old.ink; plate.arrival = old.arrival; old.ink = old.arrival = null }
    const media = plateMedia.get(el)
    if (media && old?.media?.el === media) { plate.media = old.media; old.media = null }
    else if (media) plate.media = { el: media, texture: null, w: 1, h: 1, ready: false, dirty: true, live: false, src: '', watching: false, poster: false }
    return plate
  }
  const unload = (plate: Plate): void => { release(plate.ink); release(plate.arrival); plate.ink = plate.arrival = null; dropMedia(plate.media) }
  const resize = new ResizeObserver((entries) => { const until = (frame?.now ?? 0) + 0.4; for (const e of entries) { const p = byElement.get(e.target); if (p) p.hot = until } })
  const scan = (): void => {
    const found = Array.from(document.querySelectorAll<HTMLElement>('[data-ink-plate]'))
    const next: Plate[] = []
    for (const el of found) {
      const old = byElement.get(el)
      const plate = parse(el, old)
      if (old) unload(old); else resize.observe(el)
      byElement.set(el, plate); next.push(plate)
    }
    const kept = new Set(found)
    for (const old of plates) if (!kept.has(old.el)) { unload(old); byElement.delete(old.el); resize.unobserve(old.el) }
    plates = next
    hasNight = plates.some((p) => p.night)
  }
  const measure = (plate: Plate, space: DOMRect): boolean => {
    const r = plate.el.getBoundingClientRect()
    const x = r.left - space.left, y = r.top - space.top
    const moved = Math.abs(x - plate.x) > 0.5 || Math.abs(y - plate.y) > 0.5 || Math.abs(r.width - plate.w) > 0.5 || Math.abs(r.height - plate.h) > 0.5
    plate.x = x; plate.y = y; plate.w = r.width; plate.h = r.height
    return moved
  }

  // Only a change that adds, removes or re-describes a plate is worth a new scan.
  const holdsPlate = (nodes: NodeList): boolean => { for (const n of nodes) if (n instanceof Element && (n.hasAttribute('data-ink-plate') || n.querySelector('[data-ink-plate]'))) return true; return false }
  const mutations = new MutationObserver((records) => { for (const r of records) if (r.type === 'attributes' || holdsPlate(r.addedNodes) || holdsPlate(r.removedNodes)) { dirty = true; return } })
  mutations.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: WATCHED })
  const onResize = (): void => { dirty = true }
  // A transition or animation on or around a plate: follow its box every frame until it is over.
  const onMotion = (event: Event): void => {
    if (!(event.target instanceof Element) || !frame) return
    for (const p of plates) if (event.target.contains(p.el)) p.hot = Math.max(p.hot, frame.now + 1.2)
  }
  window.addEventListener('resize', onResize)
  window.addEventListener('load', onResize)
  document.addEventListener('transitionrun', onMotion, true)
  document.addEventListener('animationstart', onMotion, true)
  document.fonts?.ready.then(onResize).catch(() => { /* measured again on resize */ })

  const setState = (plate: Plate): void => {
    const state = plate.p <= 0.001 ? 'blank' : plate.p >= 1 ? 'inked' : 'wet'
    if (state !== plate.state) { plate.state = state; plate.el.dataset.inkState = state }
  }

  /** Measure, load and advance every plate for this frame. */
  function update(f: InkFrame): void {
    frame = f; frames++
    const { canvas: cr, space: sr, dt, now } = f
    if (f.spaceElement !== spaceElement) { spaceElement = f.spaceElement; dirty = true }
    if (dirty) { dirty = false; scan(); for (const p of plates) { measure(p, sr); p.ox = sr.left; p.oy = sr.top } }
    if (pending.length) upload(pending.shift() as Tex)
    const count = plates.length
    if (!count) return
    // The page moves as one sheet, so a box that has proved it travels with the space is measured once. A few of those
    // are checked again each frame, and one that moved alone goes back to being followed.
    for (let i = 0; i < Math.min(3, count); i++) { const p = plates[cursor++ % count]; if (p.proof >= 3 && p.hot <= now && measure(p, sr)) { p.proof = 0; p.ox = sr.left; p.oy = sr.top } }
    const ox = sr.left - cr.left, oy = sr.top - cr.top
    const sideways = sr.width > cr.width * 1.2 && sr.height < cr.height * 1.5
    for (const p of plates) {
      // Until a box has kept its place through three moves of the space it is followed every frame (a fixed header never proves it).
      if (p.proof < 3) {
        if (measure(p, sr)) { p.proof = 0; p.ox = sr.left; p.oy = sr.top }
        else if (Math.abs(sr.left - p.ox) + Math.abs(sr.top - p.oy) > 8) { p.proof++; p.ox = sr.left; p.oy = sr.top }
      } else if (p.hot > now) measure(p, sr)
      const bx = p.x + ox, by = p.y + oy
      const reach = p.sin !== 0 ? Math.hypot(p.w, p.h) * 0.5 : 0
      const l = bx + p.w * 0.5 - Math.max(p.w * 0.5, reach), r = bx + p.w * 0.5 + Math.max(p.w * 0.5, reach), t = by + p.h * 0.5 - Math.max(p.h * 0.5, reach), b = by + p.h * 0.5 + Math.max(p.h * 0.5, reach)
      const has = p.w > 0.5 && p.h > 0.5
      p.visible = has && r > 0 && l < cr.width && b > 0 && t < cr.height
      const near = has && r > -cr.width * T.near && l < cr.width * (1 + T.near) && b > -cr.height * T.near && t < cr.height * (1 + T.near)
      const far = !has || r < -cr.width * T.far || l > cr.width * (1 + T.far) || b < -cr.height * T.far || t > cr.height * (1 + T.far)
      if (near && !p.near) {
        p.near = true
        if (p.inkUrl && !p.ink) p.ink = acquire(p.inkUrl, false, p.pw, p.ph)
        if (p.arrivalUrl && !p.arrival) p.arrival = acquire(p.arrivalUrl, true, 0, 0)
      } else if (far && p.near) { p.near = false; unload(p) }
      if (p.visible) syncMedia(p)

      // Progress.
      let target = 1
      const held = f.hold && !p.exempt && !f.reduced
      if (p.exempt) p.soak = clamp(num(p.el.dataset.inkSoak, 0), 0, 1)
      if (held) { target = 0; p.started = -1; p.held = true }
      else if (p.held) { p.held = false; p.ramp = now + T.releaseRamp }
      if (held) target = 0
      else if (f.reduced || p.reveal === 'none') target = 1
      else if (pin !== null) target = pin
      else if (p.reveal === 'manual') {
        const given = p.el.dataset.inkProgress
        target = given !== undefined ? num(given, 1) : p.near ? num(getComputedStyle(p.el).getPropertyValue('--ink-progress'), 1) : p.target
      } else if (p.reveal === 'load') {
        if (p.started < 0 && p.visible && ready(p)) p.started = now
        const k = p.started < 0 ? 0 : clamp((now - p.started - p.delay) / Math.max(0.05, p.duration), 0, 1)
        target = k + (k * k * (3 - 2 * k) - k) * 0.6
      } else {
        const x = (p.axis || (sideways ? 'x' : 'y')) === 'x'
        const view = x ? cr.width : cr.height
        const rest = (x ? p.x + cr.width - sr.width : p.y + cr.height - sr.height) / view
        let from = p.from, to = p.to
        // A plate that rests short of the window's end still finishes by the end of the page.
        if (rest > to) { to = Math.min(rest, 1); from = Math.max(from, to + T.enterMin) }
        target = clamp((from - (x ? bx : by) / view) / (from - to), 0, 1)
      }
      target = clamp(target, 0, 1)
      const before = p.p
      if (held || !p.seen || f.reduced || p.reveal === 'load' && pin === null || dt <= 0) { p.p = target; p.seen = p.seen || has }
      // Just released by the preloader: what is already in view writes itself in, it does not pop.
      else if (now < p.ramp) p.p = Math.min(target, p.p + Math.min((target - p.p) * (1 - Math.exp(-dt / p.tune.ease)), dt / T.releaseSeconds))
      else { p.p += (target - p.p) * (1 - Math.exp(-dt / p.tune.ease)); if (Math.abs(target - p.p) < 0.0004) p.p = target }
      p.target = target
      const moving = dt > 0 ? clamp(Math.abs(p.p - before) / dt / T.wetSpeed, 0, 1) : 0
      p.wet += (moving - p.wet) * (1 - Math.exp(-dt / (moving > p.wet ? T.wetRise : T.wetFall)))
      if (f.reduced) p.wet = 0
      setState(p)
      if (debug && frames % 6 === 0 && p.near) p.el.dataset.inkDebug = `${p.id} ${p.reveal} ${p.p.toFixed(2)}`
    }
  }

  const ready = (p: Plate): boolean => {
    if (p.kind === 'bleed' || !p.inkUrl) return !!p.media?.ready && (p.arrival?.state === 'ready' || p.arrival?.state === 'failed' || !p.arrivalUrl)
    return p.ink?.state === 'ready' && (p.arrival?.state === 'ready' || p.arrival?.state === 'failed' || !p.arrivalUrl)
  }

  const paint = (p: Plate, coverage: boolean): void => {
    if (!frame || !p.visible || p.p <= 0 || !ready(p)) return
    const { canvas: cr, space: sr } = frame
    const u = (name: string): WebGLUniformLocation | null => renderer.loc(program, name)
    const isMedia = p.kind === 'bleed' || !p.inkUrl
    const k = p.tune
    gl.uniform4f(u('uBox'), p.x + sr.left - cr.left, p.y + sr.top - cr.top, p.w, p.h)
    gl.uniform2f(u('uRot'), p.cos, p.sin)
    // The box as the plate sees it: a quarter turn swaps its sides.
    const bw = p.quarter % 2 ? p.h : p.w, bh = p.quarter % 2 ? p.w : p.h
    const qc = [1, 0, -1, 0][p.quarter], qs = [0, 1, 0, -1][p.quarter]
    gl.uniform2f(u('uSize'), p.w, p.h)
    gl.uniform2f(u('uInner'), bw, bh)
    gl.uniformMatrix2fv(u('uTurn'), false, [qc, -qs, qs, qc])
    if (isMedia) gl.uniform4f(u('uImg'), 0, 0, bw, bh)
    else {
      const aspect = p.pw > 0 && p.ph > 0 ? p.pw / p.ph : (p.ink?.w ?? 1) / (p.ink?.h ?? 1)
      const wide = bw / bh > aspect
      const iw = p.cover === wide ? bw : bh * aspect, ih = p.cover === wide ? bw / aspect : bh
      gl.uniform4f(u('uImg'), (bw - iw) * p.fx, (bh - ih) * p.fy, iw, ih)
    }
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, p.media?.texture ?? dummy)
    if (p.media?.ready) {
      const aspect = p.media.w / p.media.h, wide = bw / bh > aspect
      const mw = wide ? bw : bh * aspect, mh = wide ? bw / aspect : bh
      gl.uniform4f(u('uMediaR'), (bw - mw) * p.fx, (bh - mh) * p.fy, mw, mh)
    }
    const live = p.p < 1 && p.arrival?.state === 'ready'
    gl.uniform2f(u('uFlip'), p.flipX, p.flipY)
    gl.uniform1f(u('uP'), p.p)
    gl.uniform1f(u('uWet'), p.wet)
    gl.uniform1f(u('uSoak'), p.soak)
    gl.uniform1f(u('uLive'), live ? 1 : 0)
    gl.uniform4f(u('uFront'), k.soft, k.ragged, k.pool, k.fresh)
    gl.uniform4f(u('uBloom'), k.halo, k.haloReach, k.blur, k.dry)
    gl.uniform4f(u('uGrain'), k.blot, k.fibre, k.tooth, k.grain)
    gl.uniform4f(u('uTone'), p.density, p.vermilion, p.night ? 1 : 0, coverage ? 1 : 0)
    gl.uniform1f(u('uBack'), coverage ? 0 : p.backing)
    gl.uniform3f(u('uKind'), isMedia ? 1 : 0, isMedia || p.cover && !p.night ? T.deckle : 0, k.mapBlur)
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, p.arrival?.texture ?? dummy)
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, p.ink?.texture ?? dummy)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  }
  const pass = (): void => {
    renderer.shared(program)
    gl.uniform1i(renderer.loc(program, 'uInk'), 0); gl.uniform1i(renderer.loc(program, 'uArrival'), 1); gl.uniform1i(renderer.loc(program, 'uMedia'), 2)
    gl.bindVertexArray(renderer.screenVao)
  }

  /** Paint the night grounds into the renderer's mask. Call after `begin` and before anything that reads the night. */
  function mask(): void {
    if (!plates.some((p) => p.night && p.visible && p.p > 0 && ready(p))) return
    renderer.beginMask()
    pass()
    for (const p of plates) if (p.night) paint(p, true)
    gl.activeTexture(gl.TEXTURE0)
    renderer.endMask()
  }

  /** Draw one layer of plates in document order. */
  function draw(layer: 'under' | 'over'): void {
    let begun = false
    for (const p of plates) {
      if (p.layer !== layer || !p.visible || p.p <= 0) continue
      if (!begun) { pass(); begun = true }
      paint(p, false)
    }
    if (begun) gl.activeTexture(gl.TEXTURE0)
  }

  /** After a lost context: take the new renderer and load everything again. */
  function restore(next: KoiRenderer): void {
    renderer = next; gl = next.gl; program = next.link(PLATE_VS, PLATE_FS); dummy = makeDummy(); maxSize = gl.getParameter(gl.MAX_TEXTURE_SIZE) as number
    for (const t of textures.values()) { t.bitmap?.close(); t.refs = 0 }
    textures.clear(); pending.length = 0
    for (const p of plates) { p.ink = p.arrival = null; p.near = false; if (p.media) { p.media.texture = null; p.media.ready = false; p.media.live = false; p.media.poster = false } }
  }

  /** The plates on screen that the preloader waits for: how many, and how many have their files. */
  function screen(): { ready: number; total: number } {
    let total = 0, done = 0
    for (const p of plates) { if (!p.visible || p.exempt) continue; total++; if (ready(p) || p.ink?.state === 'failed' || p.kind === 'bleed') done++ }
    return { ready: done, total }
  }

  const api: InkApi = {
    pin(progress) { pin = progress === null ? null : clamp(progress, 0, 1) },
    get plates() { return plates.map((p) => ({ id: p.id, kind: p.kind, reveal: p.reveal, progress: p.p, target: p.target, wet: p.wet, visible: p.visible, ready: ready(p), box: frame ? [p.x + frame.space.left - frame.canvas.left, p.y + frame.space.top - frame.canvas.top, p.w, p.h] : [] })) },
    get textures() { return textures.size },
    get uploads() { return uploads },
  }

  return {
    update, mask, draw, restore, screen, api,
    /** True when the page has a night ground plate, so the rectangle flip is left out. */
    get hasNight() { return hasNight },
    /** Pin every reveal to one progress, or null to release. */
    setPin(progress: number | null): void { api.pin(progress) },
    /** Write each plate's id and progress onto its box for the lab's overlay. */
    setDebug(on: boolean): void { debug = on; if (!on) for (const p of plates) delete p.el.dataset.inkDebug },
    destroy(): void {
      destroyed = true
      mutations.disconnect(); resize.disconnect()
      window.removeEventListener('resize', onResize)
      window.removeEventListener('load', onResize)
      document.removeEventListener('transitionrun', onMotion, true)
      document.removeEventListener('animationstart', onMotion, true)
      for (const p of plates) { unload(p); delete p.el.dataset.inkState; delete p.el.dataset.inkDebug }
      plates = []; byElement.clear()
    },
  }
}

/** The plate layer the stage drives. */
export type InkLayer = ReturnType<typeof createInk>
