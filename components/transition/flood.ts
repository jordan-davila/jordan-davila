// The ink flood cover: one small WebGL2 canvas above the page. Positions are CSS pixels, y down.

const VS = /* glsl */ `#version 300 es
uniform vec2 uRes;
out vec2 vP;
void main() {
  vec2 c = vec2(float(gl_VertexID & 1), float((gl_VertexID >> 1) & 1));
  vP = c * uRes;
  gl_Position = vec4(c.x * 2.0 - 1.0, 1.0 - c.y * 2.0, 0.0, 1.0);
}`

// The width of the arrival map's copy the cover reads. It was drawn for the full 1024 file: a smaller copy is the same picture a fraction of a mip level further down.
export const FLOOD_MAP = 768
const shift = Math.log2(1024 / FLOOD_MAP)

const FS = /* glsl */ `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform vec2 uOrigin;
uniform vec2 uCentre;
uniform vec2 uReach;   // the farthest corner from the origin, and from the centre
uniform float uIn;     // 0..1: the cover arrives from the origin
uniform float uOut;    // 0..1: it soaks away from the centre outward
uniform float uAlpha;  // the whole cover, for the hand-off to a night page
uniform float uRag;
uniform vec3 uInk;
uniform sampler2D uMap;
in vec2 vP;
out vec4 frag;

const vec3 WET = vec3(0.40, 0.45, 0.55);
const vec3 WATER = vec3(0.33, 0.37, 0.45);

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fibres(vec2 q) {
  const mat2 A = mat2(0.966, 0.259, -0.259, 0.966);
  const mat2 B = mat2(0.174, 0.985, -0.985, 0.174);
  const vec2 s = vec2(0.013, 0.36);
  vec2 w = q + vec2(vnoise(q * 0.0057 + 2.7), vnoise(q * 0.0057 + 13.1)) * 90.0;
  return (vnoise((A * w) * s) + vnoise((B * w) * s + 17.3)) * 0.5;
}

void main() {
  vec2 q = vP;
  // The paper, warped so no noise lines up with the screen: blots at four turned scales, fibres, and the detail of a
  // baked arrival map (its own bleeding fingers).
  const mat2 R = mat2(0.8, 0.6, -0.6, 0.8);
  vec2 w = q + (vec2(vnoise(q * 0.0042 + 1.7), vnoise(q * 0.0042 + 8.3)) - 0.5) * 150.0;
  float blot = vnoise(w * 0.0052) * 0.46 + vnoise(R * w * 0.0135 + 5.1) * 0.3 + vnoise(R * R * w * 0.033 + 9.7) * 0.16 + vnoise(R * R * R * w * 0.08 + 3.3) * 0.08;
  vec2 muv = w / max(uRes.x, uRes.y) * 0.8 + vec2(0.05, 0.08);
  float map = textureLod(uMap, muv, ${(1 - shift).toFixed(3)}).r - textureLod(uMap, muv, ${(4.5 - shift).toFixed(3)}).r;
  float fib = fibres(q);
  float n = (blot - 0.5) * 1.2 + map * 1.3 + (fib - 0.5) * 0.25;

  // Arrival: the distance from the click, pushed back and forth by the paper.
  float rag = uRag, soft = 0.006, dry = 0.13;
  float r = length(q - uOrigin) / uReach.x;
  float lead = rag * 0.6 + soft, tail = rag * 0.6 + dry * 0.35;
  float age = uIn * (1.0 + lead + tail) - lead - r - n * rag;
  // Ink runs ahead along the fibres of the sheet, a feathered fringe in front of the wet edge.
  float inked = max(smoothstep(-soft, soft, age), smoothstep(0.58, 0.8, fib) * smoothstep(-0.028, 0.0, age) * 0.9);
  float pool = smoothstep(-soft, soft * 2.0, age) * (1.0 - smoothstep(soft * 2.0, soft * 2.0 + dry * 0.25, age));
  float fresh = 1.0 - smoothstep(dry * 0.1, dry, age);
  float halo = smoothstep(-0.05, 0.0, age) * (1.0 - inked) * step(0.001, uIn);

  // Soaking away: from the centre outward, softer, the ink paling and going in blots before it leaves.
  float gone = 0.0, pale = 0.0;
  if (uOut > 0.0) {
    float blots = vnoise(R * w * 0.011 + 7.7) * 0.55 + vnoise(R * R * w * 0.037 + 1.3) * 0.3 + vnoise(w * 0.1) * 0.15;
    float m = (blots - 0.5) * 1.1 + (vnoise(R * w * 0.0026 + 4.4) - 0.5) * 1.6 + map * 1.2 + (fib - 0.5) * 0.12;
    float s2 = 0.03, band = 0.12;
    float r2 = length(q - uCentre) / uReach.y;
    float l2 = rag * 0.5 + s2, t2 = rag * 0.6 + s2;
    float a2 = uOut * (1.0 + l2 + t2 + band) - l2 - r2 - m * rag;
    gone = smoothstep(-s2, s2, a2);
    pale = smoothstep(-band, 0.0, a2) * (1.0 - gone);
  }

  vec3 col = mix(uInk, WET, fresh * 0.42 * (1.0 - pool));
  col = mix(col, uInk * 0.6, pool * 0.6);
  col = mix(col, mix(uInk, WET, 0.55), pale * 0.7);
  float d = inked * (1.0 - gone) * (1.0 - pale * 0.45) * (1.0 - fresh * 0.08 * (1.0 - pool));
  float h = halo * 0.16 * (1.0 - gone);
  float a = (d + h * (1.0 - d)) * uAlpha;
  vec3 rgb = (col * d + WATER * h * (1.0 - d)) * uAlpha;
  frag = vec4(rgb, a);
}`

/** What one frame of the cover shows. Positions in CSS pixels. */
export type FloodFrame = { inP: number; outP: number; alpha: number; origin: [number, number]; ragged: number; color: string }

/** The cover's renderer. `null` when the browser has no WebGL2: the caller fades a plain ink sheet instead, and does the same when `works` says the program failed. */
export type Flood = { works(): boolean; draw(frame: FloodFrame): void; clear(): void; resize(): void; destroy(): void }

const rgb = (hex: string): [number, number, number] => { const n = parseInt(hex.replace('#', '').slice(0, 6).padEnd(6, '0'), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255] }

/** Creates the flood on its canvas, with the baked arrival map that gives the front its ragged, bleeding edge. */
export function createFlood(canvas: HTMLCanvasElement, mapUrl: string): Flood | null {
  const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false, powerPreference: 'low-power' })
  if (!gl) return null
  const shader = (type: number, src: string): WebGLShader => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s }
  const program = gl.createProgram()!
  gl.attachShader(program, shader(gl.VERTEX_SHADER, VS)); gl.attachShader(program, shader(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(program)
  // The program builds in the background from the first sign of a click. Asking for its status waits for it, so that is left to the first frame.
  let linked: boolean | null = null
  const vao = gl.createVertexArray()
  const u = (name: string) => gl.getUniformLocation(program, name)
  const map = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, map)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 1, 1, 0, gl.RED, gl.UNSIGNED_BYTE, new Uint8Array([128]))
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  const image = new Image()
  image.decoding = 'async'
  image.onload = () => {
    if (gl.isContextLost()) return
    gl.bindTexture(gl.TEXTURE_2D, map)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, image)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT)
  }
  image.src = mapUrl
  let w = 0, h = 0

  const resize = (): void => {
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5)
    w = window.innerWidth; h = window.innerHeight
    const bw = Math.round(w * ratio), bh = Math.round(h * ratio)
    if (canvas.width !== bw || canvas.height !== bh) { canvas.width = bw; canvas.height = bh }
  }

  return {
    works() { return (linked ??= !gl.isContextLost() && !!gl.getProgramParameter(program, gl.LINK_STATUS)) },
    resize,
    draw(f) {
      if (gl.isContextLost()) return
      if (!w) resize()
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT)
      gl.useProgram(program); gl.bindVertexArray(vao)
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, map); gl.uniform1i(u('uMap'), 0)
      const [ox, oy] = f.origin, cx = w / 2, cy = h / 2
      const far = (x: number, y: number) => Math.max(Math.hypot(x, y), Math.hypot(w - x, y), Math.hypot(x, h - y), Math.hypot(w - x, h - y))
      gl.uniform2f(u('uRes'), w, h)
      gl.uniform2f(u('uOrigin'), ox, oy)
      gl.uniform2f(u('uCentre'), cx, cy)
      gl.uniform2f(u('uReach'), far(ox, oy), far(cx, cy))
      gl.uniform1f(u('uIn'), f.inP)
      gl.uniform1f(u('uOut'), f.outP)
      gl.uniform1f(u('uAlpha'), f.alpha)
      gl.uniform1f(u('uRag'), f.ragged)
      gl.uniform3fv(u('uInk'), rgb(f.color))
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    },
    clear() { if (!gl.isContextLost()) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT) } },
    destroy() { image.onload = null; gl.deleteTexture(map); gl.deleteProgram(program); gl.deleteVertexArray(vao); gl.getExtension('WEBGL_lose_context')?.loseContext() },
  }
}
