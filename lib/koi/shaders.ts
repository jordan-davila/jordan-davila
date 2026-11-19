// GLSL for the koi stage. Positions are CSS pixels of the canvas, y down, unless a comment says otherwise.

/** Shared GLSL: view uniforms, the palette, noise and the night test (boxes, or the mask the ink stage paints). */
export const COMMON = /* glsl */ `
precision highp float;
precision highp int;
uniform vec2 uView;
uniform vec2 uOrigin;
uniform vec4 uNight[4];
uniform float uNightF[4];
uniform int uNightN;
uniform sampler2D uNightTex;
uniform float uNightOn;
uniform vec3 INK;
uniform vec3 PAPER;
uniform vec3 NIGHT_INK;
uniform vec3 NIGHT;
uniform vec3 VERMILION;
float hash(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
// 0 on paper, 1 in the night: the ink stage's flood mask when it has one, else the boxes with a ragged wet edge.
float nightAt(vec2 p) {
  float n = 0.0;
  if (uNightOn > 0.5) n = smoothstep(0.3, 0.72, texture(uNightTex, vec2(p.x / uView.x, 1.0 - p.y / uView.y)).r);
  if (uNightN == 0) return n;
  vec2 q = p - uOrigin;
  float w = (vnoise(q * 0.011) - 0.5) * 0.5 + (vnoise(q * 0.043) - 0.5) * 0.22 + (vnoise(q * 0.17) - 0.5) * 0.07;
  for (int i = 0; i < 4; i++) {
    if (i >= uNightN) break;
    vec4 b = uNight[i];
    float d = min(min(p.x - b.x, b.z - p.x), min(p.y - b.y, b.w - p.y));
    n = max(n, smoothstep(-0.07, 0.07, d / max(uNightF[i], 1.0) + w * 0.42));
  }
  return n;
}
vec4 clipOf(vec2 p) { return vec4(p.x / uView.x * 2.0 - 1.0, 1.0 - p.y / uView.y * 2.0, 0.0, 1.0); }
`

/** The fish: a mesh in space pixels, textured with ink density, crown and paper fill. */
export const FISH_VS = /* glsl */ `#version 300 es
${COMMON}
layout(location = 0) in vec2 aPos;
layout(location = 1) in vec3 aAttr;
uniform vec2 uCenter;
uniform float uScale;
out vec2 vUv;
out vec2 vP;
out float vKind;
void main() {
  vec2 p = (aPos - uCenter) * uScale + uCenter + uOrigin;
  vUv = aAttr.xy; vKind = aAttr.z; vP = p;
  gl_Position = clipOf(p);
}`

export const FISH_FS = /* glsl */ `#version 300 es
${COMMON}
uniform sampler2D uInk;
uniform sampler2D uMask;
uniform float uTime;
uniform float uAlpha;
uniform float uLight;
uniform vec4 uLook;
uniform vec3 uCrown;
uniform vec2 uTexel;
in vec2 vUv;
in vec2 vP;
in float vKind;
out vec4 frag;
void main() {
  vec3 m = texture(uMask, vUv).rgb;
  float own = smoothstep(0.3, 0.7, m.g);
  // kind 0 is the body and tail, 1 a pectoral fin, 2 a pelvic fin: each draws only its own pixels.
  float fore = smoothstep(0.35, 0.65, m.b);
  float part = vKind < 0.5 ? own : (1.0 - own) * (vKind < 1.5 ? fore : 1.0 - fore);
  if (part < 0.004) discard;
  // Wet edge: the half-dry rims breathe a fraction of a texel, the dense ink does not move.
  float t = uTime * 0.35;
  vec2 wob = vec2(vnoise(vUv * vec2(26.0, 38.0) + t), vnoise(vUv * vec2(26.0, 38.0) - t + 9.1)) - 0.5;
  vec4 tex = texture(uInk, vUv + wob * uTexel * 1.1 * uLook.z, -0.35);
  float crown = clamp(tex.r / 0.969, 0.0, 1.0);
  float ink = clamp(tex.a - crown, 0.0, 1.0);
  float breathe = vnoise(vUv * vec2(9.0, 13.0) + vec2(t * 0.6, -t * 0.45)) - 0.5;
  ink = clamp(ink + breathe * 0.22 * uLook.z * ink * (1.0 - ink), 0.0, 1.0) * uLight;
  if (uLook.x != 1.0 || uLook.y != 1.0) ink = clamp(pow(ink, uLook.y) * uLook.x, 0.0, 1.0);
  float n = nightAt(vP);
  // Near the night edge the ground under the fish is unknown, so the paper fill steps back there.
  float fill = m.r * (0.25 + 0.75 * abs(2.0 * n - 1.0));
  vec3 fillC = mix(PAPER, NIGHT, n);
  vec3 inkC = mix(INK, NIGHT_INK, n);
  float keep = (1.0 - ink) * (1.0 - crown);
  vec3 rgb = fillC * fill * keep + inkC * ink * (1.0 - crown) + uCrown * crown;
  float a = 1.0 - (1.0 - fill) * keep;
  frag = vec4(rgb, a) * part * uAlpha;
}`

/** Fullscreen triangle with its position in CSS pixels. uFlip 1 on screen, 0 into the wash buffer. */
export const SCREEN_VS = /* glsl */ `#version 300 es
${COMMON}
uniform float uFlip;
out vec2 vP;
void main() {
  vec2 c = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  vP = vec2(c.x, mix(c.y, 1.0 - c.y, uFlip)) * uView;
  gl_Position = vec4(c * 2.0 - 1.0, 0.0, 1.0);
}`

/** Wash step: carry the last buffer with the page, let it drift, spread and fade. Buffer v runs down like CSS y. */
export const WASH_STEP_FS = /* glsl */ `#version 300 es
${COMMON}
uniform sampler2D uPrev;
uniform vec2 uShift;
uniform vec2 uTexel;
uniform float uTime;
uniform float uDt;
uniform float uDecay;
uniform float uSpread;
uniform float uFloor;
in vec2 vP;
out vec4 frag;
float tap(vec2 uv) { vec2 e = step(vec2(0.0), uv) * step(uv, vec2(1.0)); return texture(uPrev, uv).r * e.x * e.y; }
void main() {
  vec2 q = vP - uOrigin;
  vec2 flow = vec2(vnoise(q * 0.0052 + vec2(0.0, uTime * 0.06)), vnoise(q * 0.0052 + vec2(31.7, -uTime * 0.06))) - 0.5;
  vec2 uv = (vP - uShift - flow * 26.0 * uDt) / uView;
  float c = tap(uv);
  float around = (tap(uv + vec2(uTexel.x, 0.0)) + tap(uv - vec2(uTexel.x, 0.0)) + tap(uv + vec2(0.0, uTexel.y)) + tap(uv - vec2(0.0, uTexel.y))) * 0.25;
  frag = vec4(max(mix(c, around, uSpread) * uDecay - uFloor, 0.0), 0.0, 0.0, 1.0);
}`

/** Wash stamps: soft discs added into the wash buffer. Instance = x, y, radius, strength. */
export const STAMP_VS = /* glsl */ `#version 300 es
${COMMON}
layout(location = 0) in vec4 aStamp;
out vec2 vL;
out float vS;
void main() {
  vec2 c = vec2(float(gl_VertexID & 1), float((gl_VertexID >> 1) & 1)) * 2.0 - 1.0;
  vL = c; vS = aStamp.w;
  vec2 p = aStamp.xy + c * aStamp.z;
  gl_Position = vec4(p / uView * 2.0 - 1.0, 0.0, 1.0);
}`

export const STAMP_FS = /* glsl */ `#version 300 es
precision highp float;
in vec2 vL;
in float vS;
out vec4 frag;
void main() { float d = dot(vL, vL); float g = exp(-d * 3.2) * (1.0 - smoothstep(0.7, 1.0, d)); frag = vec4(g * vS, 0.0, 0.0, 0.0); }`

/** Wash on the page: pale, grained, with a faint tide line where it thins out. */
export const WASH_DRAW_FS = /* glsl */ `#version 300 es
${COMMON}
uniform sampler2D uWash;
uniform vec2 uTexel;
uniform float uGain;
in vec2 vP;
out vec4 frag;
void main() {
  vec2 uv = vP / uView;
  float w = texture(uWash, uv).r;
  float gx = texture(uWash, uv + vec2(uTexel.x, 0.0)).r - texture(uWash, uv - vec2(uTexel.x, 0.0)).r;
  float gy = texture(uWash, uv + vec2(0.0, uTexel.y)).r - texture(uWash, uv - vec2(0.0, uTexel.y)).r;
  if (w < 0.004) discard;
  vec2 q = vP - uOrigin;
  // Paper tooth: pigment settles in the valleys, so the wash is speckled, never a clean gradient.
  float tooth = vnoise(q * 1.15) * 0.6 + vnoise(q * 0.47 + 11.3) * 0.4;
  float grain = 0.58 + 0.62 * smoothstep(0.2, 0.85, tooth);
  float fibre = 0.72 + 0.28 * vnoise(q * vec2(0.03, 0.14) + 3.7);
  float body = 1.0 - exp(-w * 1.4);
  float tide = clamp(length(vec2(gx, gy)) * 2.6, 0.0, 1.0) * smoothstep(0.02, 0.2, w);
  float a = min((body * 0.16 * fibre + tide * 0.06) * grain * uGain, 0.22);
  vec3 c = mix(INK, NIGHT_INK, nightAt(vP));
  frag = vec4(c * a, a);
}`

/** Marks: ripple rings (kind 0) and feed dots (kind 1). Instances = [x, y, half-size, kind], [a, alpha, seed, b]. */
export const MARK_VS = /* glsl */ `#version 300 es
${COMMON}
layout(location = 0) in vec4 aA;
layout(location = 1) in vec4 aB;
out vec2 vL;
out vec2 vP;
out vec4 vA;
out vec4 vB;
void main() {
  vec2 c = vec2(float(gl_VertexID & 1), float((gl_VertexID >> 1) & 1)) * 2.0 - 1.0;
  vL = c * aA.z; vA = aA; vB = aB;
  vP = aA.xy + vL;
  gl_Position = clipOf(vP);
}`

export const MARK_FS = /* glsl */ `#version 300 es
${COMMON}
in vec2 vL;
in vec2 vP;
in vec4 vA;
in vec4 vB;
out vec4 frag;
void main() {
  float d = length(vL);
  float ang = atan(vL.y, vL.x);
  float seed = vB.z;
  if (vA.w < 0.5) {
    // Ring: a = radius, b = stroke width. A brush does not close the circle: the stroke thins and breaks.
    vec2 around = vec2(cos(ang), sin(ang));
    float press = vnoise(around * 1.1 + seed * 31.0) * 0.8 + vnoise(around * 2.3 + seed * 17.0 + 5.0) * 0.2;
    float width = vB.w * (0.3 + 1.5 * press);
    float wobble = (vnoise(around * 1.7 + seed * 7.0) - 0.5) * 0.06 * vB.x;
    float band = 1.0 - smoothstep(width * 0.5, width * 0.5 + 1.2, abs(d - vB.x - wobble));
    // A small ring is nearly whole. As it widens the stroke runs dry and opens into one or two long arcs.
    float open = smoothstep(8.0, 70.0, vB.x);
    float gaps = smoothstep(0.42 - 0.16 * (1.0 - open), 0.6 - 0.1 * (1.0 - open), press);
    float a = band * gaps * vB.y;
    vec3 c = mix(INK, NIGHT_INK, nightAt(vP));
    frag = vec4(c * a, a);
  } else {
    // Dot: a = radius. A pressed brush tip: slightly uneven rim, a paler halo where it bled.
    float rim = vB.x * (1.0 + (vnoise(vec2(ang * 1.6 + seed * 9.0, seed)) - 0.5) * 0.14);
    float core = 1.0 - smoothstep(rim - 0.9, rim + 0.6, d);
    float halo = (1.0 - smoothstep(rim, rim * 1.9, d)) * 0.14;
    float a = max(core, halo) * vB.y;
    frag = vec4(VERMILION * a, a);
  }
}`

/** Debug lines in space pixels. */
export const LINE_VS = /* glsl */ `#version 300 es
${COMMON}
layout(location = 0) in vec2 aPos;
void main() { gl_Position = clipOf(aPos + uOrigin); gl_PointSize = 5.0; }`

export const LINE_FS = /* glsl */ `#version 300 es
precision highp float;
uniform vec4 uColor;
out vec4 frag;
void main() { frag = uColor; }`
