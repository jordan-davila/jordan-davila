import { INK_TUNING, inkColor } from '../ink/tuning'
import { NIGHT_TUNING } from '../ink/night'
import { KOI_TUNING } from './tuning'
import type { KoiMesh } from './mesh'
import type { Rig } from './rig'
import { FISH_FS, FISH_VS, LINE_FS, LINE_VS, MARK_FS, MARK_VS, SCREEN_VS, STAMP_FS, STAMP_VS, WASH_DRAW_FS, WASH_STEP_FS } from './shaders'

/** Water tuning: how the wash buffer fades and spreads. */
export const WATER_TUNING = {
  // Wash buffer size relative to the canvas in CSS pixels.
  scale: 0.25,
  // Seconds for the wash to fall to 1/e. With the spread it is gone in 3 to 5 s.
  fade: 1.25,
  // Share of each texel replaced by its neighbours per 1/60 s.
  spread: 0.22,
  gain: 1,
}

/** Largest batch sizes per frame. */
export const MAX_MARKS = 48
export const MAX_STAMPS = 96
export const MAX_NIGHTS = 4

/** A linked program with its uniform locations cached. */
export type Program = { program: WebGLProgram; uniforms: Map<string, WebGLUniformLocation | null>; palette?: string }

/** Texture unit kept for the night mask in every program. */
export const NIGHT_UNIT = 3

/** Per-frame view data shared by every pass. */
export type FrameView = { width: number; height: number; originX: number; originY: number; nights: Float32Array; feathers: Float32Array; nightCount: number; time: number }

/** WebGL2 drawing for the stage: wash, marks, fish and debug lines. Returns null without WebGL2. */
export function createRenderer(canvas: HTMLCanvasElement, rig: Rig) {
  const context = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' })
  if (!context) return null
  const gl: WebGL2RenderingContext = context
  const hidden = new URLSearchParams(location.search).get('koi') === 'hidden'

  // Programs are only started here. Asking for a shader's status waits for the GPU, so `compiled` asks once the browser says it is done.
  const parallel = gl.getExtension('KHR_parallel_shader_compile')
  const building: { program: WebGLProgram; shaders: WebGLShader[] }[] = []
  const compile = (type: number, source: string): WebGLShader => {
    const shader = gl.createShader(type)
    if (!shader) throw new Error('koi: no shader')
    gl.shaderSource(shader, source); gl.compileShader(shader)
    return shader
  }
  const link = (vs: string, fs: string): Program => {
    const program = gl.createProgram()
    if (!program) throw new Error('koi: no program')
    const shaders = [compile(gl.VERTEX_SHADER, vs), compile(gl.FRAGMENT_SHADER, fs)]
    for (const shader of shaders) gl.attachShader(program, shader)
    gl.linkProgram(program)
    building.push({ program, shaders })
    return { program, uniforms: new Map() }
  }
  /** True once every program linked so far is ready to draw with. Throws when one failed. */
  function compiled(): boolean {
    while (building.length) {
      const { program, shaders } = building[building.length - 1]
      if (parallel && !gl.isContextLost() && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) return false
      building.pop()
      if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(`koi: ${shaders.map((shader) => gl.getShaderInfoLog(shader)).filter(Boolean).join(' ') || gl.getProgramInfoLog(program) || 'link failed'}`)
      for (const shader of shaders) gl.deleteShader(shader)
    }
    return true
  }
  const loc = (p: Program, name: string): WebGLUniformLocation | null => {
    let l = p.uniforms.get(name)
    if (l === undefined) { l = gl.getUniformLocation(p.program, name); p.uniforms.set(name, l) }
    return l
  }

  const fish = link(FISH_VS, FISH_FS)
  const washStep = link(SCREEN_VS, WASH_STEP_FS)
  const washDraw = link(SCREEN_VS, WASH_DRAW_FS)
  const stamp = link(STAMP_VS, STAMP_FS)
  const mark = link(MARK_VS, MARK_FS)
  const line = link(LINE_VS, LINE_FS)

  // Textures. The ink is premultiplied in the file, so nothing is multiplied again on upload.
  const anisotropy = gl.getExtension('EXT_texture_filter_anisotropic')
  const makeTexture = (mipmaps: boolean): WebGLTexture => {
    const t = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, t)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4))
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mipmaps ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    return t
  }
  const inkTexture = makeTexture(true), maskTexture = makeTexture(true)
  let inkTexel = [1 / rig.inkSize[0], 1 / rig.inkSize[1]]
  let ready = false
  const upload = (texture: WebGLTexture, image: ImageBitmap): void => {
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
    gl.generateMipmap(gl.TEXTURE_2D)
    if (anisotropy) gl.texParameterf(gl.TEXTURE_2D, anisotropy.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(anisotropy.MAX_TEXTURE_MAX_ANISOTROPY_EXT) as number))
  }
  const fetchBitmap = async (url: string): Promise<ImageBitmap> => {
    const response = await fetch(url)
    if (!response.ok) throw new Error(`koi: ${url} ${response.status}`)
    return createImageBitmap(await response.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' })
  }
  /** Fetch and upload the rig textures. `sharp` picks the larger ink file. */
  async function load(sharp: boolean): Promise<void> {
    const [ink, mask] = await Promise.all([fetchBitmap(sharp ? rig.ink2x : rig.ink), fetchBitmap(rig.mask)])
    if (gl.isContextLost()) return
    inkTexel = [1 / ink.width, 1 / ink.height]
    upload(inkTexture, ink); upload(maskTexture, mask)
    inkBytes = Math.round(ink.width * ink.height * 4 * 4 / 3); maskBytes = Math.round(mask.width * mask.height * 4 * 4 / 3)
    ink.close(); mask.close()
    ready = true
  }

  // Fish geometry: one static and one dynamic buffer per mesh.
  type FishBuffers = { vao: WebGLVertexArrayObject; position: WebGLBuffer; count: number }
  const fishBuffers = new Map<KoiMesh, FishBuffers>()
  const buffersFor = (mesh: KoiMesh): FishBuffers => {
    let b = fishBuffers.get(mesh)
    if (b) return b
    const vao = gl.createVertexArray(), position = gl.createBuffer(), attributes = gl.createBuffer(), index = gl.createBuffer()
    gl.bindVertexArray(vao)
    gl.bindBuffer(gl.ARRAY_BUFFER, position); gl.bufferData(gl.ARRAY_BUFFER, mesh.position.byteLength, gl.DYNAMIC_DRAW)
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    gl.bindBuffer(gl.ARRAY_BUFFER, attributes); gl.bufferData(gl.ARRAY_BUFFER, mesh.attributes, gl.STATIC_DRAW)
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, index); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW)
    gl.bindVertexArray(null)
    b = { vao, position, count: mesh.indices.length }
    fishBuffers.set(mesh, b)
    return b
  }

  // Instanced quads for marks and stamps, and a small dynamic buffer for debug lines.
  const markData = new Float32Array(MAX_MARKS * 8), stampData = new Float32Array(MAX_STAMPS * 4)
  const markVao = gl.createVertexArray(), markBuffer = gl.createBuffer()
  gl.bindVertexArray(markVao); gl.bindBuffer(gl.ARRAY_BUFFER, markBuffer); gl.bufferData(gl.ARRAY_BUFFER, markData.byteLength, gl.DYNAMIC_DRAW)
  for (let i = 0; i < 2; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16); gl.vertexAttribDivisor(i, 1) }
  const stampVao = gl.createVertexArray(), stampBuffer = gl.createBuffer()
  gl.bindVertexArray(stampVao); gl.bindBuffer(gl.ARRAY_BUFFER, stampBuffer); gl.bufferData(gl.ARRAY_BUFFER, stampData.byteLength, gl.DYNAMIC_DRAW)
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 16, 0); gl.vertexAttribDivisor(0, 1)
  const lineVao = gl.createVertexArray(), lineBuffer = gl.createBuffer()
  gl.bindVertexArray(lineVao); gl.bindBuffer(gl.ARRAY_BUFFER, lineBuffer); gl.bufferData(gl.ARRAY_BUFFER, 4096, gl.DYNAMIC_DRAW)
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  const screenVao = gl.createVertexArray()
  gl.bindVertexArray(null)

  // Wash: two low-resolution targets, half-float where the browser can render to it.
  const floatTargets = !!gl.getExtension('EXT_color_buffer_float') || !!gl.getExtension('EXT_color_buffer_half_float')
  type Target = { texture: WebGLTexture; framebuffer: WebGLFramebuffer }
  let wash: Target[] = [], washW = 0, washH = 0, washLive = 0
  const makeTarget = (w: number, h: number): Target => {
    const texture = gl.createTexture(), framebuffer = gl.createFramebuffer()
    gl.bindTexture(gl.TEXTURE_2D, texture)
    if (floatTargets) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null)
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0)
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT)
    return { texture, framebuffer }
  }

  let view: FrameView | null = null
  let pixelW = 0, pixelH = 0
  // The drawing buffer never outgrows the window (and the GPU's limits): a canvas laid out taller than the page's view
  // for a moment would otherwise ask the GPU for a surface tens of thousands of pixels tall.
  const dims = gl.getParameter(gl.MAX_VIEWPORT_DIMS) as Int32Array
  const maxSide = Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE) as number, gl.getParameter(gl.MAX_RENDERBUFFER_SIZE) as number, dims[0], dims[1], 8192)
  let inkBytes = 0, maskBytes = 0, washBytes = 0, nightBytes = 0

  // Night mask: the ink stage paints its night grounds here, and every pass reads it on its own texture unit.
  const blank = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, blank)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4))
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
  let mask: { texture: WebGLTexture; framebuffer: WebGLFramebuffer; w: number; h: number } | null = null
  let nightOn = false
  const bindNight = (texture: WebGLTexture | null): void => { gl.activeTexture(gl.TEXTURE0 + NIGHT_UNIT); gl.bindTexture(gl.TEXTURE_2D, texture); gl.activeTexture(gl.TEXTURE0) }

  let palette = ''
  const shared = (p: Program): void => {
    if (!view) return
    gl.useProgram(p.program)
    if (p.palette !== palette) {
    gl.uniform3fv(loc(p, 'INK'), inkColor(INK_TUNING.ink, '#0e0e0f', [0.055, 0.055, 0.059]))
    gl.uniform3fv(loc(p, 'PAPER'), inkColor(INK_TUNING.paper, '#fafafa', [0.980, 0.980, 0.980]))
    gl.uniform3f(loc(p, 'NIGHT_INK'), 0.957 * NIGHT_TUNING.brightness, 0.957 * NIGHT_TUNING.brightness, 0.949 * NIGHT_TUNING.brightness)
    gl.uniform3fv(loc(p, 'NIGHT'), inkColor(NIGHT_TUNING.color, '#0e0e0f', [0.055, 0.055, 0.059]))
    gl.uniform3fv(loc(p, 'VERMILION'), inkColor(INK_TUNING.vermilion, '#f73c3c', [0.969, 0.235, 0.235]))
      p.palette = palette
    }
    gl.uniform2f(loc(p, 'uView'), view.width, view.height)
    gl.uniform2f(loc(p, 'uOrigin'), view.originX, view.originY)
    gl.uniform1i(loc(p, 'uNightN'), view.nightCount)
    gl.uniform1i(loc(p, 'uNightTex'), NIGHT_UNIT)
    gl.uniform1f(loc(p, 'uNightOn'), nightOn ? 1 : 0)
    if (view.nightCount > 0) { gl.uniform4fv(loc(p, 'uNight[0]'), view.nights); gl.uniform1fv(loc(p, 'uNightF[0]'), view.feathers) }
  }

  /** Size the drawing buffer and wash targets, then clear the canvas for a new frame. */
  function begin(v: FrameView, dpr: number): void {
    view = v
    palette = `${INK_TUNING.ink}|${INK_TUNING.paper}|${INK_TUNING.vermilion}|${NIGHT_TUNING.color}|${NIGHT_TUNING.brightness}`
    const capW = Math.min(maxSide, Math.ceil(window.innerWidth * dpr * 1.25)), capH = Math.min(maxSide, Math.ceil(window.innerHeight * dpr * 1.25))
    const fit = Math.min(1, capW / Math.max(1, v.width * dpr), capH / Math.max(1, v.height * dpr))
    const w = Math.max(1, Math.round(v.width * dpr * fit)), h = Math.max(1, Math.round(v.height * dpr * fit))
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h }
    pixelW = w; pixelH = h
    const ww = Math.max(8, Math.round(v.width * fit * WATER_TUNING.scale)), wh = Math.max(8, Math.round(v.height * fit * WATER_TUNING.scale))
    if (ww !== washW || wh !== washH) {
      for (const t of wash) { gl.deleteTexture(t.texture); gl.deleteFramebuffer(t.framebuffer) }
      wash = [makeTarget(ww, wh), makeTarget(ww, wh)]; washW = ww; washH = wh; washLive = 0
      washBytes = 2 * ww * wh * (floatTargets ? 8 : 4)
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, w, h)
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT)
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    nightOn = false; bindNight(blank)
  }

  /** Start painting the night mask: coverage drawn now (max blended) is what every later pass reads as night. */
  function beginMask(): void {
    const half = pixelW > (view?.width ?? 0) * 1.5 ? 0.5 : 1
    const w = Math.max(2, Math.round(pixelW * half)), h = Math.max(2, Math.round(pixelH * half))
    if (!mask || mask.w !== w || mask.h !== h) {
      if (mask) { gl.deleteTexture(mask.texture); gl.deleteFramebuffer(mask.framebuffer) }
      const texture = gl.createTexture(), framebuffer = gl.createFramebuffer()
      gl.bindTexture(gl.TEXTURE_2D, texture)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, w, h, 0, gl.RED, gl.UNSIGNED_BYTE, null)
      nightBytes = w * h
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0)
      mask = { texture, framebuffer, w, h }
    }
    nightOn = false; bindNight(blank)
    gl.bindFramebuffer(gl.FRAMEBUFFER, mask.framebuffer)
    gl.viewport(0, 0, mask.w, mask.h)
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT)
    gl.enable(gl.BLEND); gl.blendEquation(gl.MAX); gl.blendFunc(gl.ONE, gl.ONE)
  }

  /** Finish the night mask and hand it to every later pass of this frame. */
  function endMask(): void {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, pixelW, pixelH)
    gl.blendEquation(gl.FUNC_ADD); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    if (mask) { nightOn = true; bindNight(mask.texture) }
  }

  /** Advance the wash by dt, carry it by the page shift, add `count` stamps from `stamps`, and draw it. */
  function water(stamps: Float32Array, count: number, shiftX: number, shiftY: number, dt: number): void {
    if (hidden || !KOI_TUNING.wash) return
    if (!view) return
    if (count > 0) washLive = 7
    if (washLive <= 0) return
    washLive -= dt
    const [src, dst] = wash
    gl.bindFramebuffer(gl.FRAMEBUFFER, dst.framebuffer)
    gl.viewport(0, 0, washW, washH)
    gl.disable(gl.BLEND)
    shared(washStep)
    gl.uniform1f(loc(washStep, 'uFlip'), 0)
    gl.uniform2f(loc(washStep, 'uShift'), shiftX, shiftY)
    gl.uniform2f(loc(washStep, 'uTexel'), 1 / washW, 1 / washH)
    gl.uniform1f(loc(washStep, 'uTime'), view.time)
    gl.uniform1f(loc(washStep, 'uDt'), dt)
    gl.uniform1f(loc(washStep, 'uDecay'), Math.exp(-dt / WATER_TUNING.fade))
    gl.uniform1f(loc(washStep, 'uSpread'), Math.min(0.6, WATER_TUNING.spread * dt * 60))
    gl.uniform1f(loc(washStep, 'uFloor'), floatTargets ? 0.02 * dt : 0.6 / 255)
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, src.texture); gl.uniform1i(loc(washStep, 'uPrev'), 0)
    gl.bindVertexArray(screenVao); gl.drawArrays(gl.TRIANGLES, 0, 3)
    if (count > 0) {
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE)
      shared(stamp)
      gl.bindVertexArray(stampVao); gl.bindBuffer(gl.ARRAY_BUFFER, stampBuffer); gl.bufferSubData(gl.ARRAY_BUFFER, 0, stamps, 0, count * 4)
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count)
    }
    wash = [dst, src]
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, pixelW, pixelH)
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    shared(washDraw)
    gl.uniform1f(loc(washDraw, 'uFlip'), 1)
    gl.uniform2f(loc(washDraw, 'uTexel'), 1 / washW, 1 / washH)
    gl.uniform1f(loc(washDraw, 'uGain'), WATER_TUNING.gain)
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, dst.texture); gl.uniform1i(loc(washDraw, 'uWash'), 0)
    gl.bindVertexArray(screenVao); gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  /** Empty the wash, after a teleport or a resize of the space. */
  function clearWater(): void {
    for (const t of wash) { gl.bindFramebuffer(gl.FRAMEBUFFER, t.framebuffer); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT) }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); washLive = 0
  }

  /** Draw `count` rings and dots from `data` (8 floats each). */
  function marks(data: Float32Array, count: number): void {
    if (hidden) return
    if (!view || count <= 0) return
    shared(mark)
    gl.bindVertexArray(markVao); gl.bindBuffer(gl.ARRAY_BUFFER, markBuffer); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, count * 8)
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count)
  }

  /** Draw one fish. `scale` shrinks it about its centre, `light` thins the ink when it sinks. */
  function drawFish(mesh: KoiMesh, alpha: number, scale: number, light: number): void {
    if (hidden) return
    if (!view || !ready || alpha <= 0) return
    const b = buffersFor(mesh)
    shared(fish)
    gl.uniform2f(loc(fish, 'uCenter'), mesh.center[0], mesh.center[1])
    gl.uniform1f(loc(fish, 'uScale'), scale)
    gl.uniform1f(loc(fish, 'uTime'), view.time)
    gl.uniform1f(loc(fish, 'uAlpha'), alpha * KOI_TUNING.opacity)
    gl.uniform4f(loc(fish, 'uLook'), KOI_TUNING.density, KOI_TUNING.contrast, KOI_TUNING.shimmer, 0)
    gl.uniform3fv(loc(fish, 'uCrown'), inkColor(KOI_TUNING.crown, '#f73c3c', [0.969, 0.235, 0.235]))
    gl.uniform1f(loc(fish, 'uLight'), light)
    gl.uniform2f(loc(fish, 'uTexel'), inkTexel[0], inkTexel[1])
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, inkTexture); gl.uniform1i(loc(fish, 'uInk'), 0)
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, maskTexture); gl.uniform1i(loc(fish, 'uMask'), 1)
    gl.bindVertexArray(b.vao)
    gl.bindBuffer(gl.ARRAY_BUFFER, b.position); gl.bufferSubData(gl.ARRAY_BUFFER, 0, mesh.position)
    gl.drawElements(gl.TRIANGLES, b.count, gl.UNSIGNED_SHORT, 0)
    gl.activeTexture(gl.TEXTURE0)
  }

  /** Debug: a polyline or points in space pixels. */
  function lines(points: Float32Array, count: number, mode: 'strip' | 'lines' | 'points', r: number, g: number, b: number, a: number): void {
    if (!view || count <= 0) return
    shared(line)
    gl.uniform4f(loc(line, 'uColor'), r * a, g * a, b * a, a)
    gl.bindVertexArray(lineVao); gl.bindBuffer(gl.ARRAY_BUFFER, lineBuffer); gl.bufferSubData(gl.ARRAY_BUFFER, 0, points, 0, count * 2)
    gl.drawArrays(mode === 'strip' ? gl.LINE_STRIP : mode === 'lines' ? gl.LINES : gl.POINTS, 0, count)
  }

  /** Debug: the mesh as a wireframe. */
  function wire(mesh: KoiMesh): void {
    if (!view) return
    const b = buffersFor(mesh)
    shared(line)
    gl.uniform4f(loc(line, 'uColor'), 0, 0.25, 0.4, 0.4)
    gl.bindVertexArray(b.vao)
    gl.drawElements(gl.LINES, b.count, gl.UNSIGNED_SHORT, 0)
  }

  /** GPU bytes held by the koi: its textures with mip levels, the wash and night targets, and the drawing buffer (counted twice, front and back). */
  function bytes(): { textures: number; targets: number; canvas: number } {
    return { textures: inkBytes + maskBytes + 12, targets: washBytes + nightBytes, canvas: pixelW * pixelH * 4 * 2 }
  }

  return { gl, link, compiled, loc, shared, screenVao, load, begin, beginMask, endMask, water, clearWater, marks, drawFish, lines, wire, markData, stampData, bytes, isReady: () => ready, isLost: () => gl.isContextLost() }
}

/** The renderer object the stage drives. */
export type KoiRenderer = NonNullable<ReturnType<typeof createRenderer>>
