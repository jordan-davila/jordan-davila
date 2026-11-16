// Turns a rig painting (ink on white, nose up) into the koi textures and lib/koi/rig.gen.json.
//   node lib/koi/tools/prep-texture.mjs [rig-id]      (run from builds/version-24)
// Output in public/art/koi/: <id>.webp and <id>@2x.webp (premultiplied RGBA: A = ink density plus crown, RGB = crown
// colour only), <id>-mask.png (R = paper fill under the fish, G = body ownership, 1 on the body and tail, 0 on the
// pectoral and pelvic fins, B = 1 ahead of the line that separates pectoral from pelvic fins) and <id>-still.webp (a plain cut-out for the no-WebGL fallback).
import sharp from 'sharp'
import { writeFileSync, mkdirSync } from 'node:fs'
import { RIGS } from './rigs.mjs'

const id = process.argv[2] || 'koi-d'
const rig = RIGS[id]
if (!rig) { console.error(`unknown rig ${id}. Known: ${Object.keys(RIGS).join(', ')}`); process.exit(1) }

const PAD = 28
const OUT = 'public/art/koi'
mkdirSync(OUT, { recursive: true })

const { data: src, info } = await sharp(rig.source).removeAlpha().raw().toBuffer({ resolveWithObject: true })
const SW = info.width, SH = info.height
const W = SW + PAD * 2, H = SH + PAD * 2
const N = W * H

const clamp = (x, a, b) => Math.max(a, Math.min(b, x))
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const lerpTable = (xs, ys, x) => { if (x <= xs[0]) return ys[0]; for (let i = 1; i < xs.length; i++) if (x <= xs[i]) return ys[i - 1] + (ys[i] - ys[i - 1]) * (x - xs[i - 1]) / (xs[i] - xs[i - 1]); return ys[ys.length - 1] }

// Ink density and crown per pixel: pixel = white·w + vermilion·c + black·d.
const ink = new Float32Array(N), crown = new Float32Array(N)
for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) {
  const i = (y * SW + x) * 3, o = (y + PAD) * W + x + PAD
  const r = src[i] / 255, g = src[i + 1] / 255
  const c = clamp((r - g) / 0.735, 0, 1)
  const d = clamp(1 - g - 0.765 * c, 0, 1)
  crown[o] = smooth(0.04, 0.9, c)
  ink[o] = Math.pow(clamp((d - 0.018) / 0.93, 0, 1), rig.gamma ?? 1)
}

// Measured frame: nose and tail tip rows, spine column (padded pixels).
const rowHas = (y) => { for (let x = 0; x < W; x++) if (ink[y * W + x] > 0.06 || crown[y * W + x] > 0.06) return true; return false }
let top = 0; while (top < H && !rowHas(top)) top++
let bottom = H - 1; while (bottom > 0 && !rowHas(bottom)) bottom--
const noseY = rig.noseY != null ? rig.noseY + PAD : top
const tailY = rig.tailY != null ? rig.tailY + PAD : bottom
const spineX = rig.spineX + PAD
const L = tailY - noseY
const sOf = (y) => (y - noseY) / L
const lOf = (x) => (x - spineX) / L

// Fade the last rows so a painting that touches its frame does not end in a cut.
for (let y = 0; y < H; y++) { const k = smooth(H - PAD + 1, H - PAD - 14, y) * smooth(PAD - 1, PAD + 6, y); if (k < 1) for (let x = 0; x < W; x++) { ink[y * W + x] *= k; crown[y * W + x] *= k } }
for (let x = 0; x < W; x++) { const k = smooth(PAD - 1, PAD + 8, x) * smooth(W - PAD + 1, W - PAD - 8, x); if (k < 1) for (let y = 0; y < H; y++) { ink[y * W + x] *= k; crown[y * W + x] *= k } }

// Separable box blur on a float plane.
function blur(a, radius) {
  const t = new Float32Array(N), out = new Float32Array(N), n = radius * 2 + 1
  for (let y = 0; y < H; y++) { let s = 0; for (let x = -radius; x <= radius; x++) s += a[y * W + clamp(x, 0, W - 1)]; for (let x = 0; x < W; x++) { t[y * W + x] = s / n; s += a[y * W + clamp(x + radius + 1, 0, W - 1)] - a[y * W + clamp(x - radius, 0, W - 1)] } }
  for (let x = 0; x < W; x++) { let s = 0; for (let y = -radius; y <= radius; y++) s += t[clamp(y, 0, H - 1) * W + x]; for (let y = 0; y < H; y++) { out[y * W + x] = s / n; s += t[clamp(y + radius + 1, 0, H - 1) * W + x] - t[clamp(y - radius, 0, H - 1) * W + x] } }
  return out
}

// Silhouette: close the painted marks, flood the outside from the frame, erode back.
const marks = new Float32Array(N)
for (let i = 0; i < N; i++) marks[i] = ink[i] > 0.035 || crown[i] > 0.05 ? 1 : 0
const R = 9
const grown = blur(marks, R)
const outside = new Uint8Array(N)
const stack = [0, W - 1, (H - 1) * W, N - 1]
while (stack.length) { const i = stack.pop(); if (outside[i] || grown[i] > 0.035) continue; outside[i] = 1; const x = i % W; if (x > 0) stack.push(i - 1); if (x < W - 1) stack.push(i + 1); if (i >= W) stack.push(i - W); if (i < N - W) stack.push(i + W) }
const solid = new Float32Array(N)
for (let i = 0; i < N; i++) solid[i] = outside[i] ? 0 : 1
const shrunk = blur(solid, R)
const sil = new Float32Array(N)
for (let i = 0; i < N; i++) sil[i] = shrunk[i] > 0.82 ? 1 : 0
const silSoft = blur(sil, 2)

// Body ownership from the authored profile (body, barbels and tail belong to the strip; the four fins do not).
const [ps, pw] = rig.profile
const own = new Float32Array(N), fill = new Float32Array(N)
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const s = sOf(y), l = Math.abs(lOf(x)), i = y * W + x
  const edge = s < rig.barbelEnd ? Math.max(rig.barbelHalf, lerpTable(ps, pw, s)) : s > rig.tailOpen ? 1 : lerpTable(ps, pw, s)
  own[i] = l < edge + rig.ownMargin ? 1 : 0
  // Fins and the tail fan are thin: their paper fill is lighter than the body's.
  const tailThin = 1 - (1 - rig.finFill) * smooth(rig.tailCut - 0.01, rig.tailCut + 0.08, s)
  fill[i] = silSoft[i] * (own[i] ? tailThin : rig.finFill)
}
const ownSoft = blur(own, 1)

// Main texture, premultiplied.
const rgba = Buffer.alloc(N * 4)
for (let i = 0; i < N; i++) {
  const c = crown[i], d = ink[i] * (1 - c)
  rgba[i * 4] = Math.round(247 * c); rgba[i * 4 + 1] = Math.round(60 * c); rgba[i * 4 + 2] = Math.round(60 * c)
  rgba[i * 4 + 3] = Math.round(255 * clamp(c + d, 0, 1))
}
const small = rig.smallLongSide / H
const webp = { quality: 92, alphaQuality: 100, effort: 6, smartSubsample: true }
// Resizing premultiplied data must not premultiply again, so each plane is scaled as plain channels.
async function writeScaled(file, scale) {
  const w = Math.round(W * scale), h = Math.round(H * scale)
  const rgb = await sharp(rgba, { raw: { width: W, height: H, channels: 4 } }).removeAlpha().resize(w, h, { kernel: 'lanczos3' }).raw().toBuffer()
  const a = await sharp(rgba, { raw: { width: W, height: H, channels: 4 } }).extractChannel(3).resize(w, h, { kernel: 'lanczos3' }).raw().toBuffer()
  const out = Buffer.alloc(w * h * 4)
  for (let i = 0; i < w * h; i++) { out[i * 4] = rgb[i * 3]; out[i * 4 + 1] = rgb[i * 3 + 1]; out[i * 4 + 2] = rgb[i * 3 + 2]; out[i * 4 + 3] = a[i] }
  await sharp(out, { raw: { width: w, height: h, channels: 4 } }).webp(webp).toFile(file)
  return [w, h]
}
const big = await writeScaled(`${OUT}/${id}@2x.webp`, 1)
const sm = await writeScaled(`${OUT}/${id}.webp`, small)

// Mask at half size.
const mask = Buffer.alloc(N * 3)
for (let i = 0; i < N; i++) { mask[i * 3] = Math.round(255 * fill[i]); mask[i * 3 + 1] = Math.round(255 * ownSoft[i]); mask[i * 3 + 2] = sOf(Math.floor(i / W)) < rig.finSplit ? 255 : 0 }
const mw = Math.round(W / 2), mh = Math.round(H / 2)
await sharp(mask, { raw: { width: W, height: H, channels: 3 } }).resize(mw, mh, { kernel: 'cubic' }).png({ compressionLevel: 9, palette: false }).toFile(`${OUT}/${id}-mask.png`)

// Plain cut-out for the fallback image: straight alpha, ink colour baked in.
const still = Buffer.alloc(N * 4)
for (let i = 0; i < N; i++) {
  const c = crown[i], d = ink[i] * (1 - c), f = fill[i]
  const a = 1 - (1 - f) * (1 - d) * (1 - c)
  const mix = (paper, inkC, red) => a > 0 ? (paper * f * (1 - d) * (1 - c) + inkC * d * (1 - c) + red * c) / a : 0
  still[i * 4] = Math.round(mix(250, 14, 247)); still[i * 4 + 1] = Math.round(mix(250, 14, 60)); still[i * 4 + 2] = Math.round(mix(250, 15, 60)); still[i * 4 + 3] = Math.round(255 * a)
}
await sharp(still, { raw: { width: W, height: H, channels: 4 } }).resize({ height: 1200 }).webp({ quality: 88, alphaQuality: 90 }).toFile(`${OUT}/${id}-still.webp`)

const meta = {
  id,
  ink: `/art/koi/${id}.webp`, inkSize: sm,
  ink2x: `/art/koi/${id}@2x.webp`, ink2xSize: big,
  mask: `/art/koi/${id}-mask.png`,
  still: `/art/koi/${id}-still.webp`,
  // Texture frame: uv of the nose, and one body length expressed in u and in v.
  uSpine: spineX / W, vNose: noseY / H, lenU: L / W, lenV: L / H,
  barbelEnd: rig.barbelEnd, barbelHalf: rig.barbelHalf,
  profile: rig.profile, tailCut: rig.tailCut, tailHalf: rig.tailHalf, tailFan: rig.tailFan,
  fins: rig.fins,
}
writeFileSync('lib/koi/rig.gen.json', JSON.stringify(meta, null, 2) + '\n')
process.stdout.write(`${id}: source ${SW}x${SH}, nose y ${noseY - PAD}, tail y ${tailY - PAD}, spine x ${spineX - PAD}, length ${L}px` + '\n')
process.stdout.write(`wrote ${OUT}/${id}@2x.webp ${big.join('x')}, ${id}.webp ${sm.join('x')}, ${id}-mask.png ${mw}x${mh}, ${id}-still.webp, lib/koi/rig.gen.json` + '\n')
