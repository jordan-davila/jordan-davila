import { BEND_SEGMENTS, bendKnots } from './bend'
import { INK_LOAD } from './load'
import { plateMedia } from './media'
import { NIGHT_TUNING } from './night'
import { preload } from './preload'
import type { KoiRenderer, Program } from '@/lib/koi/renderer'
import { PLATE_FS, PLATE_VS } from './shaders'
import { arrivalWidth, coveringWidth, sizedUrl } from './sizes'
import { INK_TUNING, type InkKind, type KindTuning } from './tuning'

/** What the stage hands the plates every frame. Rectangles are viewport rectangles of the canvas and the koi space. `hold` keeps every plate outside `[data-ink-preload]` at 0. `live` is false until the programs are compiled: files load, nothing is uploaded. `dpr` is the drawing buffer's pixel ratio. */
export type InkFrame = { dt: number; now: number; canvas: DOMRect; space: DOMRect; spaceElement: Element | null; reduced: boolean; hold: boolean; live: boolean; dpr: number }

/** One line per plate for tests and the lab. */
export type PlateInfo = { id: string; kind: InkKind; reveal: string; progress: number; target: number; wet: number; visible: boolean; ready: boolean; box: number[] }

/** What `window.__ink` exposes for tests and the lab. */
export type InkApi = { pin(progress: number | null): void; replay(loadOnly?: boolean): void; readonly plates: PlateInfo[]; readonly textures: number; readonly uploads: number; readonly bytes: InkBytes; reload(): void }

/** GPU memory of the stage in bytes: plate textures, media frames, the koi's textures, targets and drawing buffer, decoded images waiting (CPU), the peak, the budget, and plates evicted so far. */
export type InkBytes = { total: number; plates: number; media: number; koi: number; targets: number; canvas: number; decoded: number; peak: number; budget: number; evictions: number; textures: number }

/** GPU memory policy: budget in MB (desktop, phone), upload MB per frame, files under way at a time, one- or two-channel textures for single-ink plates, and how near (in viewports) a parked plate must come to load again. */
export const INK_GPU = { budget: 160, budgetPhone: 80, uploadMB: 12, decodes: 6, pack: true, soon: 0.4 }

// Plates whose ink is one colour (characters, the night ground) keep only alpha; inscriptions are grey with a fixed tint and keep alpha and grey.
const PACK: Partial<Record<InkKind, 1 | 2>> = { kanji: 1, ground: 1, inscription: 2 }
const PACK_INK = [14 / 255, 14 / 255, 16 / 255]
const PACK_VS = `#version 300 es
void main() { vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)); gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`
const PACK_FS = `#version 300 es
precision highp float;
uniform sampler2D uSrc;
uniform float uRG;
out vec4 o;
void main() { vec4 t = texelFetch(uSrc, ivec2(gl_FragCoord.xy), 0); o = vec4(t.a, uRG * t.g, 0.0, 1.0); }`

declare global {
  /** `__inkEarly`: files of the first screen that the page asked for before any script had loaded, by address. */
  interface Window { __ink?: InkApi; __inkEarly?: Record<string, Promise<Response> | undefined> }
}

type Tex = { url: string; base: string; full: number; width: number; texture: WebGLTexture | null; w: number; h: number; refs: number; state: 'loading' | 'ready' | 'failed'; grey: boolean; bitmap: ImageBitmap | null; pack: 0 | 1 | 2; bytes: number; prio: number; options: ImageBitmapOptions }
type Media = { el: HTMLVideoElement | HTMLImageElement; texture: WebGLTexture | null; w: number; h: number; ready: boolean; dirty: boolean; live: boolean; src: string; watching: boolean; poster: boolean; bytes: number }
type Plate = {
  el: HTMLElement; id: string; kind: InkKind; tune: KindTuning; layer: 'under' | 'over'; reveal: 'enter' | 'load' | 'manual' | 'none'
  homeNight: boolean; soft: boolean; cover: boolean; fx: number; fy: number; density: number; vermilion: number; flipX: number; flipY: number; cos: number; sin: number; quarter: number; night: boolean; backing: number; ft: number; fb: number
  hang: boolean; unroll: number; stretch: number; knots: Float32Array | null; bend: string; tone: number; side: number; hair: number[]; hairKey: string
  inkUrl: string; arrivalUrl: string; pw: number; ph: number; from: number; to: number; delay: number; duration: number; axis: string
  x: number; y: number; w: number; h: number; hot: number; proof: number; ox: number; oy: number
  target: number; p: number; wet: number; seen: boolean; started: number; kept: boolean; state: string
  near: boolean; visible: boolean; ink: Tex | null; arrival: Tex | null; media: Media | null
  sizedW: number; sizedH: number; sizedAt: number; settled: boolean; aw: number; inkNeed: number; arrivalNeed: number; inkNext: Tex | null; arrivalNext: Tex | null
  exempt: boolean; chrome: boolean; fixedNeed: number; held: boolean; ramp: number; soak: number; parked: boolean; lastSeen: number
}

const KINDS: InkKind[] = ['kanji', 'inscription', 'stamp', 'painting', 'texture', 'ground', 'bleed']
const WATCHED = ['data-ink-plate', 'data-ink-src', 'data-ink-arrival', 'data-ink-kind', 'data-ink-layer', 'data-ink-reveal', 'data-ink-fit', 'data-ink-focus', 'data-ink-tone', 'data-ink-flip', 'data-ink-rotate', 'data-ink-night', 'data-ink-backing', 'data-ink-feather', 'data-ink-hang', 'data-ink-window', 'data-ink-delay', 'data-ink-duration', 'data-ink-media-on', 'data-ink-axis', 'data-ink-size', 'data-ink-need']
const clamp = (x: number, a: number, b: number): number => Math.max(a, Math.min(b, x))
const num = (value: string | undefined, fallback: number): number => { const n = parseFloat(value ?? ''); return Number.isFinite(n) ? n : fallback }
// A hanging scroll is drawn as a strip of this many rows, so it can bend; its side hairlines default to --color-hair.
const HANG_ROWS = 32
const HAIR = [14 / 255, 14 / 255, 15 / 255, 0.16]
const STRAIGHT = bendKnots([], null)
// A CSS colour as rgb() or #hex, 0..1 with alpha, or null.
const colorOf = (value: string): number[] | null => {
  const v = value.trim()
  const hex = v.match(/^#([\da-f]{6})([\da-f]{2})?$/i)
  if (hex) { const n = parseInt(hex[1], 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255, hex[2] ? parseInt(hex[2], 16) / 255 : 1] }
  const parts = v.match(/^rgba?\(([^)]*)\)$/i)?.[1].split(/[\s,/]+/).filter(Boolean).map((part) => part.endsWith('%') ? parseFloat(part) / 100 : parseFloat(part))
  if (!parts || parts.length < 3 || parts.some((n) => !Number.isFinite(n))) return null
  return [parts[0] / 255, parts[1] / 255, parts[2] / 255, parts[3] ?? 1]
}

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
  const pending: Tex[] = [], decodeQueue: Tex[] = []
  let uploads = 0, cursor = 0, frames = 0, decoding = 0
  let screenIn = false, scrolled = false, pace = 0, startX = 0, startY = 0, lastX = NaN, lastY = NaN
  let gpuPlates = 0, gpuMedia = 0, decoded = 0, peak = 0, evictions = 0
  let packer: Program = renderer.link(PACK_VS, PACK_FS), packFb: WebGLFramebuffer | null = null
  let hasNight = false
  let frame: InkFrame | null = null
  let spaceElement: Element | null = null
  // A stand-in so no sampler is ever left without a texture.
  const makeDummy = (): WebGLTexture => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); return t }
  let dummy = makeDummy()

  // Textures: shared by url and counted. Decodes run a few at a time, nearest first; uploads are capped in bytes per
  // frame, nearest first, so a fling queues work instead of doing it all at once.
  const acquire = (base: string, full: number, tall: number, need: number, grey: boolean, pack: 0 | 1 | 2 = 0): Tex => {
    // A copy that is already here and covers the box serves too, even when it is larger than this box needs.
    let t: Tex | undefined
    for (const held of textures.values()) if (held.base === base && held.state !== 'failed' && held.width >= Math.min(need, full) && (!t || held.width < t.width)) t = held
    if (t) { t.refs++; return t }
    const copy = coveringWidth(full, need), width = copy || full, height = tall * width / Math.max(1, full), url = copy ? sizedUrl(base, copy) : base
    const cap = Math.min(maxSize, Math.max(window.innerWidth, window.innerHeight) < 1000 ? T.maxTexturePhone : T.maxTexture)
    const scale = !grey && Math.max(width, height) > cap ? cap / Math.max(width, height) : 1
    const options: ImageBitmapOptions = { premultiplyAlpha: grey ? 'none' : 'premultiply', colorSpaceConversion: 'none' }
    if (scale < 1) { options.resizeWidth = Math.round(width * scale); options.resizeHeight = Math.round(height * scale); options.resizeQuality = 'high' }
    t = { url, base, full, width, texture: null, w: 1, h: 1, refs: 1, state: 'loading', grey, bitmap: null, pack: grey || !INK_GPU.pack ? 0 : pack, bytes: 0, prio: 0, options }
    textures.set(url, t)
    decodeQueue.push(t)
    return t
  }
  const file = async (url: string, prio: number): Promise<Blob> => {
    const early = window.__inkEarly?.[url]
    if (early) delete window.__inkEarly?.[url]
    const response = await (early?.catch(() => fetch(url)) ?? fetch(url, { priority: prio > 0 ? 'low' : 'high' }))
    if (!response.ok) throw new Error(`ink: ${url} ${response.status}`)
    return response.blob()
  }
  const startDecodes = (): void => {
    if (decodeQueue.length > 1) decodeQueue.sort((a, b) => a.prio - b.prio)
    while (decoding < INK_GPU.decodes && decodeQueue.length) {
      const entry = decodeQueue.shift() as Tex
      if (entry.refs <= 0 || destroyed) continue
      decoding++
      file(entry.url, entry.prio)
        // A copy that is missing (a bake without its sizes) falls back to the plate's own file.
        .catch((error: unknown) => { if (entry.url === entry.base) throw error; entry.width = entry.full; return file(entry.base, entry.prio) })
        .then((blob) => createImageBitmap(blob, entry.options))
        .then((bitmap) => { if (destroyed || entry.refs <= 0) { bitmap.close(); return } entry.bitmap = bitmap; decoded += bitmap.width * bitmap.height * 4; pending.push(entry) })
        .catch((error: unknown) => { entry.state = 'failed'; if (!destroyed) console.error(error) })
        .finally(() => { decoding-- })
    }
  }
  const release = (t: Tex | null): void => {
    if (!t || --t.refs > 0) return
    if (t.texture) { gl.deleteTexture(t.texture); gpuPlates -= t.bytes; t.bytes = 0 }
    if (t.bitmap) { decoded -= t.bitmap.width * t.bitmap.height * 4; t.bitmap.close() }
    t.bitmap = null; t.texture = null
    if (textures.get(t.url) === t) textures.delete(t.url)
  }
  // One-channel (alpha) or two-channel (alpha, grey) copy of a premultiplied image, made on the GPU from a short-lived RGBA texture.
  const packInto = (texture: WebGLTexture, bitmap: ImageBitmap, mode: 1 | 2): void => {
    const w = bitmap.width, h = bitmap.height
    packFb ??= gl.createFramebuffer()
    const temp = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, temp)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bitmap)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
    peak = Math.max(peak, total() + w * h * 4)
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texImage2D(gl.TEXTURE_2D, 0, mode === 1 ? gl.R8 : gl.RG8, w, h, 0, mode === 1 ? gl.RED : gl.RG, gl.UNSIGNED_BYTE, null)
    gl.bindFramebuffer(gl.FRAMEBUFFER, packFb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0)
    gl.viewport(0, 0, w, h); gl.disable(gl.BLEND)
    gl.useProgram(packer.program); gl.uniform1i(renderer.loc(packer, 'uSrc'), 0); gl.uniform1f(renderer.loc(packer, 'uRG'), mode === 2 ? 1 : 0)
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, temp)
    gl.bindVertexArray(renderer.screenVao); gl.drawArrays(gl.TRIANGLES, 0, 3)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, null, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.deleteTexture(temp)
  }
  const upload = (t: Tex): number => {
    if (!t.bitmap || t.refs <= 0 || gl.isContextLost()) return 0
    const bitmap = t.bitmap, w = bitmap.width, h = bitmap.height
    const texture = gl.createTexture()
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE)
    let channels = 4
    if (t.grey) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, bitmap); channels = 1 }
    else if (t.pack) { packInto(texture as WebGLTexture, bitmap, t.pack); channels = t.pack; gl.bindTexture(gl.TEXTURE_2D, texture) }
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bitmap)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    t.w = w; t.h = h; t.texture = texture; t.state = 'ready'
    t.bytes = Math.round(w * h * channels * 4 / 3); gpuPlates += t.bytes
    decoded -= w * h * 4; bitmap.close(); t.bitmap = null; uploads++
    return t.bytes
  }
  const koiBytes = (): { textures: number; targets: number; canvas: number } => renderer.bytes()
  const total = (): number => { const k = koiBytes(); return gpuPlates + gpuMedia + k.textures + k.targets + k.canvas }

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
    try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source); m.w = w; m.h = h; m.ready = true; uploads++; gpuMedia += w * h * 4 - m.bytes; m.bytes = w * h * 4 } catch (error) { console.error(error) }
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
  const dropMedia = (m: Media | null): void => { if (m?.texture) gl.deleteTexture(m.texture); if (m) { gpuMedia -= m.bytes; m.bytes = 0; m.texture = null; m.ready = false; m.live = false; m.poster = false } }

  // Plates: read from the DOM. Everything the stage needs is on the box as data attributes.
  const parse = (el: HTMLElement, old: Plate | undefined): Plate => {
    const d = el.dataset
    const kind = KINDS.includes(d.inkKind as InkKind) ? (d.inkKind as InkKind) : 'painting'
    const feather = (d.inkFeather ?? '').split(/[\s,]+/)
    const focus = (d.inkFocus ?? '').split(/[\s,]+/), span = (d.inkWindow ?? '').split(/[\s,]+/), size = (d.inkSize ?? '').split(/[\s,]+/)
    // A quarter turn happens inside the box. Any other angle turns the box about its centre.
    const degrees = num(d.inkRotate, 0), quarter = Math.abs(degrees / 90 - Math.round(degrees / 90)) < 1e-4 ? ((Math.round(degrees / 90) % 4) + 4) % 4 : -1
    const turn = quarter >= 0 ? 0 : degrees * Math.PI / 180
    const reveal = d.inkReveal === 'load' || d.inkReveal === 'manual' || d.inkReveal === 'none' ? d.inkReveal : 'enter'
    const plate: Plate = {
      el, id: d.inkPlate ?? '', kind, tune: T.kinds[kind], layer: d.inkLayer === 'under' ? 'under' : 'over', reveal,
      homeNight: el.classList.contains('night-art__ground'), soft: d.inkTone === 'soft',
      cover: d.inkFit === 'cover', fx: clamp(num(focus[0], 0.5), 0, 1), fy: clamp(num(focus[1], 0.5), 0, 1),
      density: d.inkTone === 'soft' ? T.softDensity : 1, vermilion: d.inkTone === 'vermilion' ? 1 : 0,
      flipX: d.inkFlip?.includes('x') ? 1 : 0, flipY: d.inkFlip?.includes('y') ? 1 : 0, cos: Math.cos(turn), sin: Math.sin(turn), quarter: Math.max(0, quarter), night: d.inkNight !== undefined, backing: d.inkBacking === undefined ? 0 : d.inkBacking === 'shape' ? 2 : 1, ft: num(feather[0], 0), fb: num(feather[1], 0),
      hang: d.inkHang !== undefined, unroll: old?.unroll ?? 1, stretch: old?.stretch ?? 1, knots: old?.knots ?? null, bend: old?.bend ?? '', tone: old?.tone ?? 0, side: old?.side ?? 1, hair: old?.hair ?? HAIR, hairKey: old?.hairKey ?? '',
      inkUrl: d.inkSrc ?? '', arrivalUrl: d.inkArrival ?? '', pw: num(size[0], 0), ph: num(size[1], 0),
      from: num(span[0], NaN), to: num(span[1], NaN), delay: num(d.inkDelay, 0), duration: num(d.inkDuration, NaN), axis: el.closest<HTMLElement>('[data-ink-axis]')?.dataset.inkAxis ?? '',
      x: old?.x ?? 0, y: old?.y ?? 0, w: old?.w ?? 0, h: old?.h ?? 0, hot: old?.hot ?? 0, proof: 0, ox: 0, oy: 0,
      target: old?.target ?? 0, p: old?.p ?? 0, wet: old?.wet ?? 0, seen: old?.seen ?? false, started: old?.started ?? -1, kept: old?.kept ?? false, state: old?.state ?? '',
      near: false, visible: false, ink: null, arrival: null, media: null,
      sizedW: -1, sizedH: -1, sizedAt: 0, settled: reveal === 'none' && !!el.closest('[data-site-header]'), aw: arrivalWidth(d.inkSrc, num(size[0], 0)), inkNeed: 0, arrivalNeed: 0, inkNext: null, arrivalNext: null,
      exempt: !!el.closest('[data-ink-preload]'), chrome: !!el.closest('[data-site-header]'), fixedNeed: num(d.inkNeed, 0), held: old?.held ?? false, ramp: old?.ramp ?? 0, soak: old?.soak ?? 0, parked: old?.parked ?? false, lastSeen: old?.lastSeen ?? -1,
    }
    // Keep what is already loaded when the files did not change.
    if (old && old.inkUrl === plate.inkUrl && old.arrivalUrl === plate.arrivalUrl) { plate.ink = old.ink; plate.arrival = old.arrival; plate.inkNext = old.inkNext; plate.arrivalNext = old.arrivalNext; old.ink = old.arrival = old.inkNext = old.arrivalNext = null }
    const media = plateMedia.get(el)
    if (media && old?.media?.el === media) { plate.media = old.media; old.media = null }
    else if (media) plate.media = { el: media, texture: null, w: 1, h: 1, ready: false, dirty: true, live: false, src: '', watching: false, poster: false, bytes: 0 }
    return plate
  }
  const unload = (plate: Plate): void => { release(plate.ink); release(plate.arrival); release(plate.inkNext); release(plate.arrivalNext); plate.ink = plate.arrival = plate.inkNext = plate.arrivalNext = null; dropMedia(plate.media) }
  // A decoded texture that does not fit and is not wanted on screen yet: its plates let go of it and wait until they are close.
  const parkUsers = (t: Tex): void => { for (const p of plates) { if (p.ink === t || p.arrival === t) { unload(p); p.parked = true } else if (p.inkNext === t || p.arrivalNext === t) { release(p.inkNext); release(p.arrivalNext); p.inkNext = p.arrivalNext = null } } }
  let underBudget = true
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

  // The image inside a box as the plate sees it (a quarter turn swaps its sides): width and height in CSS pixels.
  const fitted = (p: Plate): [number, number] => {
    const bw = p.quarter % 2 ? p.h : p.w, bh = p.quarter % 2 ? p.w : p.h
    if (!p.inkUrl || p.pw <= 0 || p.ph <= 0) return [bw, bh]
    const aspect = p.pw / p.ph, wide = bw / Math.max(1e-3, bh) > aspect
    return p.cover === wide ? [bw, bw / aspect] : [bh * aspect, bh]
  }
  // Whether a plate on screen still waits for one of its own files. Footage does not count: its clip may load much later.
  const awaits = (p: Plate): boolean => !!p.inkUrl && (!p.ink || p.ink.state === 'loading') || !!p.arrivalUrl && !p.settled && (!p.arrival || p.arrival.state === 'loading')
  // How wide the plate's files must be for its box, in device pixels. The arrival map is baked at half the ink and is read through a blur of `mapBlur` levels.
  const size = (p: Plate, dpr: number): void => {
    if (p.sizedW === p.w && p.sizedH === p.h && p.sizedAt === dpr) return
    p.sizedW = p.w; p.sizedH = p.h; p.sizedAt = dpr
    const drawn = (p.fixedNeed || fitted(p)[0]) * dpr * (dpr > 1.5 && (p.kind === 'painting' || p.kind === 'texture' || p.kind === 'ground') ? INK_LOAD.coarse : 1)
    p.inkNeed = drawn; p.arrivalNeed = drawn / (p.inkUrl ? 2 : 1) / Math.pow(2, p.tune.mapBlur)
  }
  const load = (p: Plate): void => {
    if (p.inkUrl && !p.ink) p.ink = acquire(p.inkUrl, p.pw, p.ph, p.inkNeed, false, PACK[p.kind] ?? 0)
    if (p.arrivalUrl && !p.arrival && !p.settled) p.arrival = acquire(p.arrivalUrl, p.aw, p.aw * p.ph / Math.max(1, p.pw), p.arrivalNeed, true)
    p.parked = false
  }
  // The box grew past the copy it holds: the larger one loads beside it and takes over when it is in.
  const grow = (p: Plate): void => {
    if (p.ink && !p.inkNext && p.ink.state === 'ready' && p.ink.width < p.ink.full && p.ink.width < p.inkNeed * 0.98) p.inkNext = acquire(p.inkUrl, p.pw, p.ph, p.inkNeed, false, PACK[p.kind] ?? 0)
    if (p.arrival && !p.arrivalNext && p.arrival.state === 'ready' && p.arrival.width < p.arrival.full && p.arrival.width < p.arrivalNeed * 0.98) p.arrivalNext = acquire(p.arrivalUrl, p.aw, p.aw * p.ph / Math.max(1, p.pw), p.arrivalNeed, true)
    if (p.inkNext && p.inkNext.state !== 'loading') { if (p.inkNext.state === 'ready') { release(p.ink); p.ink = p.inkNext } else release(p.inkNext); p.inkNext = null }
    if (p.arrivalNext && p.arrivalNext.state !== 'loading') { if (p.arrivalNext.state === 'ready') { release(p.arrival); p.arrival = p.arrivalNext } else release(p.arrivalNext); p.arrivalNext = null }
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

  // States are written together once the frame has read every box it needs: a write between two reads costs a layout.
  const changed = new Set<Plate>()
  const setState = (plate: Plate): void => {
    const state = plate.p <= 0.001 ? 'blank' : plate.p >= 1 ? 'inked' : 'wet'
    if (state !== plate.state) { plate.state = state; changed.add(plate) }
  }

  /** Write the states that changed in this frame onto their boxes. */
  function commit(): void {
    if (!changed.size) return
    for (const p of changed) if (p.el.dataset.inkState !== p.state) p.el.dataset.inkState = p.state
    changed.clear()
  }

  /** Measure, load and advance every plate for this frame. */
  function update(f: InkFrame): void {
    frame = f; frames++
    const { canvas: cr, space: sr, dt, now } = f
    if (f.spaceElement !== spaceElement) { spaceElement = f.spaceElement; dirty = true; scrolled = false; lastX = NaN }
    if (dirty) { dirty = false; scan(); for (const p of plates) { measure(p, sr); p.ox = sr.left; p.oy = sr.top } }
    for (const t of textures.values()) t.prio = Infinity
    const count = plates.length
    if (!count) return
    // The page moves as one sheet, so a box that has proved it travels with the space is measured once. A few of those
    // are checked again each frame, and one that moved alone goes back to being followed.
    for (let i = 0; i < Math.min(3, count); i++) { const p = plates[cursor++ % count]; if (p.proof >= 3 && p.hot <= now && measure(p, sr)) { p.proof = 0; p.ox = sr.left; p.oy = sr.top } }
    const ox = sr.left - cr.left, oy = sr.top - cr.top
    const sideways = sr.width > cr.width * 1.2 && sr.height < cr.height * 1.5
    // How far ahead files load: nothing past the screen until the screen is in, then one viewport, and the full reach once the page has moved.
    const travel = Number.isNaN(lastX) ? 0 : Math.abs(ox - lastX) / cr.width + Math.abs(oy - lastY) / cr.height
    if (Number.isNaN(lastX)) { startX = ox; startY = oy }
    lastX = ox; lastY = oy
    if (!scrolled && Math.abs(ox - startX) + Math.abs(oy - startY) > 24) scrolled = true
    pace += ((dt > 0 ? Math.min(6, travel / dt) : 0) - pace) * (1 - Math.exp(-dt / 0.25))
    const reachOut = scrolled ? Math.min(T.far - 0.3, T.near + pace * INK_LOAD.lead) : INK_LOAD.ahead
    const first = screenIn || scrolled
    let waiting = false
    for (const p of plates) {
      // Until a box has kept its place through three moves of the space it is followed every frame (a fixed header never proves it).
      if (p.proof < 3) {
        if (measure(p, sr)) { p.proof = 0; p.ox = sr.left; p.oy = sr.top }
        else if (Math.abs(sr.left - p.ox) + Math.abs(sr.top - p.oy) > 8) { p.proof++; p.ox = sr.left; p.oy = sr.top }
      } else if (p.hot > now) measure(p, sr)
      const bx = p.x + ox, by = p.y + oy
      const reach = p.sin !== 0 ? Math.hypot(p.w, p.h) * 0.5 : p.hang ? Math.hypot(p.w, p.h) * 0.5 + p.h * 0.1 : 0
      const l = bx + p.w * 0.5 - Math.max(p.w * 0.5, reach), r = bx + p.w * 0.5 + Math.max(p.w * 0.5, reach), t = by + p.h * 0.5 - Math.max(p.h * 0.5, reach), b = by + p.h * 0.5 + Math.max(p.h * 0.5, reach)
      const has = p.w > 0.5 && p.h > 0.5
      p.visible = has && r > 0 && l < cr.width && b > 0 && t < cr.height
      if (has) size(p, f.dpr)
      const far = !has || r < -cr.width * T.far || l > cr.width * (1 + T.far) || b < -cr.height * T.far || t > cr.height * (1 + T.far)
      const away = has ? Math.max(0, -r / cr.width, l / cr.width - 1, -b / cr.height, t / cr.height - 1) : Infinity
      const near = away <= reachOut
      if (p.visible) { p.lastSeen = now; if (awaits(p)) waiting = true }
      if (far) {
        // Out of reach: everything it holds goes now, also in the middle of a fling.
        if (p.near || p.ink || p.arrival || p.media?.texture) { p.near = false; unload(p) }
        p.parked = false
      } else {
        if (near) p.near = true
        // Load when on screen or, once the screen is in, when about to be; ahead of that only while the budget has room. An evicted plate waits until it is close.
        const want = p.visible || first && (away < INK_GPU.soon || p.near && !p.parked && underBudget)
        if (want && (p.inkUrl && !p.ink || p.arrivalUrl && !p.arrival && !p.settled)) load(p)
        else if (p.visible) grow(p)
        // On screen the largest boxes come first, then whatever is nearest.
        const prio = p.exempt ? -2 : p.visible ? -Math.min(1, p.w * p.h / (cr.width * cr.height)) : away
        for (const tex of [p.ink, p.arrival, p.inkNext, p.arrivalNext]) if (tex) tex.prio = Math.min(tex.prio, prio)
      }
      if (p.visible) syncMedia(p)
      // A hanging scroll: how far it is unrolled and how it bends, from the same custom properties its DOM rods read; its hover tone and hairlines.
      const style = p.hang && p.near ? getComputedStyle(p.el) : null
      if (style && !f.reduced) {
        const unroll = num(style.getPropertyValue('--ink-unroll'), 1), bend = style.getPropertyValue('--ink-bend')
        p.unroll = clamp(unroll, 0, 1); p.stretch = clamp(unroll, 1, 1.25)
        if (bend !== p.bend) {
          p.bend = bend
          const [turns, shade] = bend.split('/'), deg = (turns ?? '').trim().split(/\s+/).map((v) => num(v, 0) * Math.PI / 180), light = (shade ?? '').trim().split(/\s+/).map((v) => num(v, 0))
          p.knots = deg.length === BEND_SEGMENTS ? bendKnots(deg, light.length === BEND_SEGMENTS + 1 ? light : null, p.knots ?? undefined) : null
        }
        p.tone = clamp(num(style.getPropertyValue('--hang-tone'), 0), 0, 1) * num(style.getPropertyValue('--tw-frame-tone'), 0.05)
        p.side = Math.max(0, num(style.getPropertyValue('--tw-frame-side'), 1))
        const rule = style.getPropertyValue('--rule')
        if (rule !== p.hairKey) { p.hairKey = rule; p.hair = colorOf(rule) ?? HAIR }
      } else if (p.hang && f.reduced) { p.unroll = 1; p.stretch = 1; p.knots = null; p.bend = ''; p.tone = 0 }

      // Progress.
      let target = 1
      const turn = preload.turn, whole = preload.whole.has(p.el)
      const held = !whole && !f.reduced && (f.hold && !p.exempt || turn.wait && !p.exempt && !p.chrome || preload.blank.has(p.el))
      p.soak = p.exempt ? clamp(num(p.el.dataset.inkSoak, 0), 0, 1) : p.chrome ? 0 : turn.soak
      if (held) { target = 0; p.started = -1; p.held = true }
      else if (whole) { p.held = false; p.ramp = 0 }
      else if (p.held) { p.held = false; p.ramp = now + T.releaseRamp }
      // What stood finished while motion was paused stays finished when it plays again; a plate that follows the scroll does so again once it has been out of sight.
      if (f.reduced && p.visible) p.kept = p.reveal !== 'manual'
      else if (p.kept && !p.visible && p.reveal !== 'load') p.kept = false
      if (held) target = 0
      else if (whole || T.instant || f.reduced || p.reveal === 'none' || p.kept) target = 1
      else if (T.pinEnabled) target = T.pin
      else if (pin !== null) target = pin
      else if (p.reveal === 'manual') {
        const given = p.el.dataset.inkProgress
        target = given !== undefined ? num(given, 1) : p.near ? num((style ?? getComputedStyle(p.el)).getPropertyValue('--ink-progress'), 1) : p.target
      } else if (p.reveal === 'load') {
        if (p.started < 0 && p.visible && ready(p)) p.started = now
        const k = p.started < 0 ? 0 : clamp(((now - p.started) * T.loadSpeed - p.delay) / Math.max(0.05, Number.isNaN(p.duration) ? T.loadSeconds : p.duration), 0, 1)
        target = k + (k * k * (3 - 2 * k) - k) * 0.6
      } else {
        const x = (p.axis || (sideways ? 'x' : 'y')) === 'x'
        const view = x ? cr.width : cr.height
        const rest = (x ? p.x + cr.width - sr.width : p.y + cr.height - sr.height) / view
        let from = Number.isNaN(p.from) ? T.enterFrom : p.from, to = Number.isNaN(p.to) ? T.enterTo : p.to
        if (p.night && p.homeNight) { from = x ? NIGHT_TUNING.desktopFrom : NIGHT_TUNING.phoneFrom; to = x ? NIGHT_TUNING.desktopTo : NIGHT_TUNING.phoneTo }
        // A plate that rests short of the window's end still finishes by the end of the page.
        if (rest > to) { to = Math.min(rest, 1); from = Math.max(from, to + T.enterMin) }
        target = from === to ? ((x ? bx : by) / view <= to ? 1 : 0) : clamp((from - (x ? bx : by) / view) / (from - to), 0, 1)
      }
      target = clamp(target, 0, 1)
      const before = p.p
      if (held || whole || T.instant || T.pinEnabled || !p.seen || f.reduced || p.reveal === 'load' && pin === null || dt <= 0) { p.p = target; p.seen = p.seen || has }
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

    screenIn = !waiting

    const budget = (Math.max(window.innerWidth, window.innerHeight) < 1000 ? INK_GPU.budgetPhone : INK_GPU.budget) * 1048576
    startDecodes()
    // Uploads: nearest first, up to the per-frame cap (at least one, so a single large plate still lands).
    if (pending.length && f.live) {
      if (pending.length > 1) pending.sort((a, b) => a.prio - b.prio)
      let spent = 0
      while (pending.length) {
        const next = pending[0], estimate = next.bitmap ? next.bitmap.width * next.bitmap.height * (next.pack || 4) * 4 / 3 : 0
        if (spent > 0 && spent + estimate > INK_GPU.uploadMB * 1048576) break
        if (next.prio > 0 && total() + estimate > budget) { pending.shift(); parkUsers(next); continue }
        pending.shift(); spent += upload(next)
      }
    }
    // Over budget: plates off screen give their textures back, least recently seen first. A texture a plate on screen uses stays.
    if (total() > budget) {
      const candidates = plates.filter((p) => !p.visible && (p.ink?.texture || p.arrival?.texture || p.media?.texture)).sort((a, b) => a.lastSeen - b.lastSeen)
      for (const p of candidates) { if (total() <= budget * 0.9) break; unload(p); p.parked = true; evictions++ }
    }
    underBudget = total() < budget * 0.8
    peak = Math.max(peak, total())
  }

  // A hanging scroll's paper is drawn as soon as it unrolls, before its ink.
  const shows = (p: Plate): boolean => p.p > 0 || p.hang && p.backing > 0 && p.unroll > 0
  const ready = (p: Plate): boolean => {
    if (p.kind === 'bleed' || !p.inkUrl) return !!p.media?.ready && (p.arrival?.state === 'ready' || p.arrival?.state === 'failed' || !p.arrivalUrl)
    return p.ink?.state === 'ready' && (p.settled || p.arrival?.state === 'ready' || p.arrival?.state === 'failed' || !p.arrivalUrl)
  }

  const paint = (p: Plate, coverage: boolean): void => {
    if (!T.visible[p.kind] || !frame || !p.visible || !shows(p) || !ready(p)) return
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
      const [iw, ih] = fitted(p)
      gl.uniform4f(u('uImg'), (bw - iw) * p.fx, (bh - ih) * p.fy, iw, ih)
    }
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, p.media?.texture ?? dummy)
    if (p.media?.ready) {
      const aspect = p.media.w / p.media.h, wide = bw / bh > aspect
      const mw = wide ? bw : bh * aspect, mh = wide ? bw / aspect : bh
      gl.uniform4f(u('uMediaR'), (bw - mw) * p.fx, (bh - mh) * p.fy, mw, mh)
    }
    const live = p.p <= 0 || p.p < 1 && p.arrival?.state === 'ready'
    gl.uniform2f(u('uFlip'), p.flipX, p.flipY)
    gl.uniform1f(u('uP'), p.p)
    gl.uniform1f(u('uWet'), p.wet)
    gl.uniform1f(u('uSoak'), p.soak)
    gl.uniform1f(u('uLive'), live ? 1 : 0)
    gl.uniform4f(u('uFront'), k.soft, k.ragged, k.pool, k.fresh)
    gl.uniform4f(u('uBloom'), k.halo, k.haloReach, k.blur, k.dry)
    gl.uniform4f(u('uGrain'), k.blot, k.fibre, k.tooth, k.grain)
    gl.uniform4f(u('uTone'), (p.soft ? T.softDensity : p.density) * T.density * (p.id === 'tex-stars' ? NIGHT_TUNING.stars : 1) * (p.media ? 1 - p.soak : 1) * (p.settled ? p.p : 1), p.vermilion, p.night ? 1 : 0, coverage ? 1 : 0)
    gl.uniform1f(u('uBack'), coverage ? 0 : p.backing)
    gl.uniform2f(u('uFeather'), Math.min(p.ft, p.h * 0.3), Math.min(p.fb, p.h * 0.15))
    gl.uniform3f(u('uUnroll'), p.unroll, T.unrollEdge, p.hang ? 1 : 0)
    gl.uniform1f(u('uRows'), p.hang ? HANG_ROWS : 1)
    gl.uniform4f(u('uHang'), p.hang ? 1 : 0, p.hang ? p.stretch : 1, p.hang && !coverage ? p.side : 0, p.hang && !coverage ? p.tone : 0)
    if (p.hang) { gl.uniform4fv(u('uKnot[0]'), p.knots ?? STRAIGHT); gl.uniform4f(u('uHair'), p.hair[0], p.hair[1], p.hair[2], p.hair[3]) }
    // A hanging scroll's edges are its hairlines, so they stay straight: no deckle.
    gl.uniform3f(u('uKind'), isMedia ? 1 : 0, !p.hang && (isMedia || p.cover && !p.night) ? T.deckle : 0, k.mapBlur)
    gl.uniform1f(u('uPack'), p.ink?.texture ? p.ink.pack : 0)
    gl.uniform1f(u('uLod'), p.ink?.texture ? Math.log2(Math.max(1, p.pw / p.ink.w)) : 0)
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, p.arrival?.texture ?? dummy)
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, p.ink?.texture ?? dummy)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, p.hang ? 2 * (HANG_ROWS + 1) : 4)
  }
  const pass = (): void => {
    renderer.shared(program)
    gl.uniform1f(renderer.loc(program, 'uWetStrength'), T.wetStrength)
    gl.uniform1f(renderer.loc(program, 'uInkChanged'), T.ink.toLowerCase() === '#0e0e0f' ? 0 : 1)
    gl.uniform1f(renderer.loc(program, 'uNightChanged'), NIGHT_TUNING.color.toLowerCase() === '#0e0e0f' ? 0 : 1)
    gl.uniform1i(renderer.loc(program, 'uInk'), 0); gl.uniform1i(renderer.loc(program, 'uArrival'), 1); gl.uniform1i(renderer.loc(program, 'uMedia'), 2)
    gl.uniform3f(renderer.loc(program, 'uPackInk'), PACK_INK[0], PACK_INK[1], PACK_INK[2])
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
      if (p.layer !== layer || !p.visible || !shows(p)) continue
      if (!begun) { pass(); begun = true }
      paint(p, false)
    }
    if (begun) gl.activeTexture(gl.TEXTURE0)
  }

  /** After a lost context: take the new renderer and load everything again. */
  function restore(next: KoiRenderer): void {
    renderer = next; gl = next.gl; program = next.link(PLATE_VS, PLATE_FS); dummy = makeDummy(); maxSize = gl.getParameter(gl.MAX_TEXTURE_SIZE) as number
    for (const t of textures.values()) { t.bitmap?.close(); t.refs = 0 }
    textures.clear(); pending.length = 0; decodeQueue.length = 0
    gpuPlates = 0; gpuMedia = 0; decoded = 0; packer = next.link(PACK_VS, PACK_FS); packFb = null
    for (const p of plates) { p.ink = p.arrival = p.inkNext = p.arrivalNext = null; p.near = false; p.parked = false; if (p.media) { p.media.texture = null; p.media.ready = false; p.media.live = false; p.media.poster = false; p.media.bytes = 0 } }
  }

  /** The plates on screen that the preloader waits for: how many, and how many have their files. */
  function screen(): { ready: number; total: number } {
    let total = 0, done = 0
    for (const p of plates) { if (!p.visible || p.exempt) continue; total++; if (ready(p) || p.ink?.state === 'failed' || p.kind === 'bleed') done++ }
    return { ready: done, total }
  }

  /** Whether this box's plate has its files on the GPU. */
  function drawable(el: Element): boolean {
    const p = byElement.get(el)
    return !!p && ready(p)
  }

  const api: InkApi = {
    pin(progress) { pin = progress === null ? null : clamp(progress, 0, 1) },
    replay(loadOnly = false) { for (const p of plates) { if (loadOnly && p.reveal !== 'load' || p.exempt) continue; p.p = 0; p.target = 0; p.started = -1; p.kept = false; p.seen = true; p.ramp = (frame?.now ?? 0) + T.releaseRamp; setState(p) } },
    get plates() { return plates.map((p) => ({ id: p.id, kind: p.kind, reveal: p.reveal, progress: p.p, target: p.target, wet: p.wet, visible: p.visible, ready: ready(p), box: frame ? [p.x + frame.space.left - frame.canvas.left, p.y + frame.space.top - frame.canvas.top, p.w, p.h] : [] })) },
    get textures() { return textures.size },
    get uploads() { return uploads },
    get bytes() { const k = koiBytes(); return { total: total(), plates: gpuPlates, media: gpuMedia, koi: k.textures, targets: k.targets, canvas: k.canvas, decoded, peak, budget: (Math.max(window.innerWidth, window.innerHeight) < 1000 ? INK_GPU.budgetPhone : INK_GPU.budget) * 1048576, evictions, textures: textures.size } },
    reload() { for (const p of plates) { unload(p); p.near = false; p.parked = false } peak = 0 },
  }

  return {
    update, commit, mask, draw, restore, screen, drawable, api,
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
