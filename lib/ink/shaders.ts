// GLSL for ink plates. Positions are CSS pixels of the canvas, y down. Paper noise is fixed to the page (space pixels).
import { COMMON } from '@/lib/koi/shaders'

/** A plate quad at its DOM box, turned about the box centre; a hanging scroll is a strip of rows bent along its centreline. vL is the unbent position inside the box. */
export const PLATE_VS = /* glsl */ `#version 300 es
${COMMON}
uniform vec4 uBox;
uniform vec2 uRot;
uniform float uRows;   // rows of the strip: 1 for the plain quad
uniform vec4 uHang;    // a hanging scroll: 1 while it bends, its stretch below the rod, side hairline px, hover tone; (0, 1, 0, 0) for none
uniform vec4 uKnot[9]; // its centreline at s = k/8: x and y in paper lengths from the top centre, the angle (radians, clockwise), a shade
out vec2 vL;
out vec2 vP;
out vec2 vQ;
out float vShade;
void main() {
  vec2 c = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1) / uRows);
  vec2 l = c * uBox.zw, d = l - uBox.zw * 0.5;
  vec2 p = uBox.xy + uBox.zw * 0.5 + vec2(d.x * uRot.x - d.y * uRot.y, d.x * uRot.y + d.y * uRot.x);
  vL = l; vQ = p - uOrigin; vShade = 0.0;
  // A hanging scroll: each row sits on the centreline (a cubic between knots), square to it; the paper keeps its grain (vQ) while it moves.
  if (uHang.x > 0.5) {
    float f = c.y * 8.0, t = f - min(floor(f), 7.0);
    int k = int(min(floor(f), 7.0));
    vec4 a = uKnot[k], b = uKnot[k + 1];
    vec2 ta = vec2(-sin(a.z), cos(a.z)) * 0.125, tb = vec2(-sin(b.z), cos(b.z)) * 0.125;
    float t2 = t * t, t3 = t2 * t;
    vec2 line = (2.0 * t3 - 3.0 * t2 + 1.0) * a.xy + (t3 - 2.0 * t2 + t) * ta + (3.0 * t2 - 2.0 * t3) * b.xy + (t3 - t2) * tb;
    float turn = mix(a.z, b.z, t);
    p = uBox.xy + vec2(uBox.z * 0.5, 0.0) + line * uBox.w * uHang.y + vec2(cos(turn), sin(turn)) * d.x;
    vShade = mix(a.w, b.w, t);
  }
  vP = p;
  gl_Position = clipOf(p);
}`

/** The reveal: progress against the arrival map with a ragged, pooled, drying front. Ink plates and media plates. */
export const PLATE_FS = /* glsl */ `#version 300 es
${COMMON}
uniform sampler2D uInk;
uniform sampler2D uArrival;
uniform sampler2D uMedia;
uniform vec4 uImg;     // the plate image inside the box: x, y, w, h
uniform vec4 uMediaR;  // the media inside the box: x, y, w, h
uniform vec2 uSize;    // box size
uniform vec2 uInner;   // box size as the plate sees it: sides swapped by a quarter turn
uniform mat2 uTurn;    // box to plate, for quarter turns made inside the box
uniform vec2 uFlip;
uniform float uP;      // progress 0..1
uniform float uWet;    // 1 while the progress is moving, falls to 0 at rest
uniform float uLive;   // 0 when settled: the plate as baked
uniform float uSoak;   // 0..1: the ink soaks away into the paper (the opening's character and the page transitions)
uniform vec4 uFront;   // soft, ragged, pool, fresh
uniform vec4 uBloom;   // halo, halo reach, blur while fresh, dry length
uniform vec4 uGrain;   // noise weights blot, fibre, tooth, and granulation
uniform vec4 uTone;    // density, vermilion, is the night ground, write coverage only
uniform vec3 uKind;    // media plate, deckle of the box edge in pixels (0 for none), blur of the arrival map
uniform float uWetStrength;
uniform float uInkChanged;
uniform float uNightChanged;
uniform float uBack;   // 0 none, 1 the whole box, 2 the painted shape: an opaque ground (paper, or night in the night) under the ink
uniform vec2 uFeather; // fade into the paper over this many pixels from the box's top and bottom edges, 0 for none
uniform vec3 uUnroll;  // a hanging scroll: the share of the box unrolled from its top, the depth of that soft edge in pixels, 1 while it hangs (paper before ink, grain on the paper); (1, 0, 0) for none
uniform vec4 uHang;    // a hanging scroll: 1 while it bends, its stretch, side hairline px, hover tone
uniform vec4 uHair;    // its side hairlines: colour and alpha
uniform float uPack;   // ink texture layout: 0 premultiplied RGBA, 1 alpha only (ink colour uPackInk), 2 alpha and premultiplied grey with a fixed tint
uniform vec3 uPackInk;
uniform float uLod;    // mip levels the ink texture is smaller than the baked plate, so a blur asked for in the plate's levels stays the same
in vec2 vL;
in vec2 vP;
in vec2 vQ;
in float vShade;
out vec4 frag;

const vec3 WET = vec3(0.40, 0.45, 0.55);

// The plate's ink as premultiplied RGBA, whatever layout it was uploaded in.
vec4 inkOf(vec4 t) {
  if (uPack < 0.5) return t;
  if (uPack < 1.5) return vec4(uPackInk * t.r, t.r);
  return vec4(t.g + 0.5 / 255.0 * t.r, t.g, t.g + 2.5 / 255.0 * t.r, t.r);
}
const vec3 WATER = vec3(0.33, 0.37, 0.45);

// Fibres of the sheet: long curved hairs lying every way, three stretched noises on a slowly bent sheet.
float fibres(vec2 q) {
  const mat2 A = mat2(0.966, 0.259, -0.259, 0.966);
  const mat2 B = mat2(0.174, 0.985, -0.985, 0.174);
  const mat2 C = mat2(-0.766, 0.643, -0.643, -0.766);
  const vec2 s = vec2(0.013, 0.36);
  vec2 w = q + vec2(vnoise(q * 0.0057 + 2.7), vnoise(q * 0.0057 + 13.1)) * 90.0;
  return (vnoise((A * w) * s) + vnoise((B * w) * s + 17.3) + vnoise((C * w) * s + 41.9)) * 0.3333;
}

void main() {
  vec2 at = uTurn * (vL - 0.5 * uSize) + 0.5 * uInner;
  vec2 uv = (at - uImg.xy) / uImg.zw;
  vec2 border = min(uv, 1.0 - uv) * uImg.zw;
  float clip = clamp(min(border.x, border.y) + 0.5, 0.0, 1.0);
  // A hanging scroll is drawn down to its unrolled share; the edge is soft and slightly ragged, never below the share.
  if (uUnroll.x < 1.0) {
    float edge = uUnroll.x * uSize.y - uUnroll.y * (0.3 + 0.5 * vnoise(vec2(vL.x * 0.045, 3.7)) + 0.2 * vnoise(vec2(vL.x * 0.23, 8.1)));
    clip *= 1.0 - smoothstep(edge - uUnroll.y, edge, vL.y);
  }
  if (clip <= 0.0) discard;
  vec2 suv = mix(uv, 1.0 - uv, uFlip);
  vec2 q = uUnroll.z > 0.5 ? vQ : vP - uOrigin;
  float media = uKind.x;

  float inked = 1.0, pool = 0.0, fresh = 0.0, halo = 0.0, tooth = 0.5;
  if (uLive > 0.5 || uKind.y > 0.0) tooth = vnoise(q * 1.15) * 0.6 + vnoise(q * 0.47 + 11.3) * 0.4;
  if (uLive > 0.5) {
    float soft = uFront.x, rag = uFront.y, dry = uBloom.w;
    float blot = vnoise(q * 0.011) * 0.42 + vnoise(q * 0.027 + 5.1) * 0.28 + vnoise(q * 0.071 + 9.7) * 0.18 + vnoise(q * 0.19 + 3.3) * 0.12;
    float n = (blot - 0.5) * uGrain.x + (fibres(q) - 0.5) * 1.7 * uGrain.y + (tooth - 0.5) * uGrain.z;
    // The whole map is used: nothing is inked at 0, and at 1 even the last pixel has dried.
    float lead = rag * 0.5 + soft, tail = rag * 0.5 + dry;
    float age = uP * (1.0 + lead + tail) - lead - texture(uArrival, suv, uKind.z).r - n * rag;
    inked = smoothstep(-soft, soft, age);
    // Ink gathers unevenly along the wet edge: the pooled band swells and thins with the paper.
    pool = smoothstep(-soft * 0.6, soft * 1.1, age) * (1.0 - smoothstep(soft * 1.1, soft * 1.1 + dry * 0.3, age)) * clamp(1.0 + n * 1.5, 0.35, 1.0);
    fresh = 1.0 - smoothstep(dry * 0.12, dry, age);
    halo = smoothstep(-uBloom.y, 0.0, age) * (1.0 - inked) * smoothstep(0.0, 0.04, uP);
  }
  // Fresh ink is strongest while the progress moves and keeps a trace at rest.
  float wetness = fresh * (0.45 + 0.55 * uWet) * uWetStrength;

  vec3 col; float d; float h = 0.0;
  if (media > 0.5) {
    vec3 film = texture(uMedia, (at - uMediaR.xy) / uMediaR.zw).rgb;
    // The picture arrives as ink: grey-blue and pale behind the front, its colour develops as it dries.
    float luma = dot(film, vec3(0.299, 0.587, 0.114));
    vec3 wash = mix(vec3(0.13, 0.15, 0.20), vec3(0.76, 0.78, 0.82), luma);
    col = mix(film, wash, wetness * uFront.w);
    col = mix(col, INK, pool * uFront.z);
    col *= 1.0 - (tooth - 0.5) * uGrain.w * fresh;
    d = inked * (1.0 - wetness * 0.16);
    h = halo * uBloom.x;
  } else {
    vec4 tex = inkOf(texture(uInk, suv, fresh * uBloom.z));
    float dens = tex.a;
    col = dens > 0.002 ? tex.rgb / dens : INK;
    if (uInkChanged > 0.5) col = mix(col, INK, 1.0 - smoothstep(0.05, 0.4, max(col.r, max(col.g, col.b)) - min(col.r, min(col.g, col.b))));
    if (uTone.z > 0.5 && uNightChanged > 0.5) col = NIGHT;
    col = mix(col, VERMILION, uTone.y);
    if (uSoak > 0.0) {
      // Soaking away: the ink spreads into the paper and pales, then goes in blots, the dry end of the stroke first.
      float blots = vnoise(q * 0.021) * 0.6 + vnoise(q * 0.083 + 7.7) * 0.4;
      dens = mix(dens, inkOf(textureLod(uInk, suv, 1.0 + uSoak * 4.0 - uLod)).a, min(1.0, uSoak * 1.6));
      dens *= (1.0 - smoothstep(0.0, 0.4, uSoak * 1.7 - blots * 0.5 - (1.0 - texture(uArrival, suv).r) * 0.3)) * (1.0 - 0.35 * uSoak);
      col = mix(col, WET, uSoak * 0.5);
    }
    // Pale and bluer while fresh, darker where it pools at the wet edge, pigment caught in the paper's tooth.
    float pale = wetness * uFront.w * (1.0 - pool);
    d = dens * inked * (1.0 - pale);
    d *= 1.0 - (tooth - 0.5) * uGrain.w * fresh * (1.0 - pool);
    d = min(1.0, d * (1.0 + pool * uFront.z));
    col = mix(col, WET, pale * 0.6);
    col = mix(col, col * 0.55, pool * uFront.z * 0.6);
    if (uBloom.x > 0.0 && halo > 0.0) h = halo * uBloom.x * smoothstep(0.02, 0.5, inkOf(textureLod(uInk, suv, 4.0 - uLod)).a);
  }

  vec3 water = WATER;
  if (uTone.z < 0.5) {
    float night = nightAt(vP);
    if (night > 0.0 && media < 0.5) {
      // In the night dark ink turns paper white and keeps its steps of grey. Light ink and colour stay.
      float luma = dot(col, vec3(0.299, 0.587, 0.114));
      float chroma = max(col.r, max(col.g, col.b)) - min(col.r, min(col.g, col.b));
      float lit = max(luma, mix(0.953, 0.5, smoothstep(0.05, 0.5, luma)));
      col = mix(col, mix(NIGHT_INK * (lit / 0.953), col, smoothstep(0.16, 0.4, chroma)), night);
    }
    water = mix(WATER, NIGHT_INK, night);
  }

  // The edge of a cropped box (footage, a frame onto a painting) is never ruler straight.
  if (uKind.y > 0.0) {
    vec2 rim = min(vL, uSize - vL);
    float deckle = (vnoise(q * 0.19 + 3.3) - 0.5) * 2.6 + (tooth - 0.5) * 1.8;
    clip *= smoothstep(-0.7, 0.7, min(rim.x, rim.y) - (1.3 + deckle) * uKind.y);
  }
  // A banner fades into the paper at its top and bottom, so its crop never shows and nothing is laid over the koi.
  if (uFeather.x > 0.0) clip *= smoothstep(0.0, uFeather.x, vL.y);
  if (uFeather.y > 0.0) clip *= smoothstep(0.0, uFeather.y, uSize.y - vL.y);
  d *= uTone.x * clip;
  h *= uTone.x * clip * (1.0 - d);
  if (uTone.w > 0.5) { frag = vec4(d + h); return; }
  vec3 rgb = col * d + water * h;
  float a = d + h;
  // A backed plate is a sheet of its own: the ground behind it is hidden, paper on paper and night in the night.
  // It arrives with the ink. A shape backing is the painting's own silhouette: its ink blurred and filled.
  float back = uBack > 0.0 ? clip * (uUnroll.z > 0.5 ? 1.0 : inked) : 0.0;
  if (uBack > 1.5) back *= smoothstep(0.05, 0.2, inkOf(textureLod(uInk, suv, 4.5 - uLod)).a);
  if (back > 0.0) {
    vec3 ground = mix(PAPER, NIGHT, uTone.z < 0.5 ? nightAt(vP) : 0.0);
    rgb += ground * back * (1.0 - a);
    a += back * (1.0 - a);
  }
  // A hanging scroll's sheet: a faint shade where it curves from the light, the hover tone, and its side hairlines bending with it.
  if (uHang.x > 0.5) {
    rgb *= 1.0 - 0.07 * max(vShade, 0.0) + 0.03 * max(-vShade, 0.0);
    rgb = mix(rgb, INK * a, uHang.w);
    if (uHang.z > 0.0) {
      float side = (1.0 - smoothstep(uHang.z - 0.5, uHang.z + 0.5, min(vL.x, uSize.x - vL.x))) * clip * uHair.a;
      rgb = uHair.rgb * side + rgb * (1.0 - side);
      a = side + a * (1.0 - side);
    }
  }
  frag = vec4(rgb, a);
}`
