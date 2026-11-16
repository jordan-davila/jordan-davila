// Prints the silhouette extents of a rig painting row by row, to author its entry in rigs.mjs.
//   node lib/koi/tools/measure-rig.mjs <painting.png> [step]
import sharp from 'sharp'

const [, , file, stepArg] = process.argv
if (!file) { console.error('usage: measure-rig.mjs <painting.png> [step]'); process.exit(1) }
const step = Number(stepArg || 24)
const { data, info } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true })
const { width: W, height: H } = info
const ink = (x, y) => { const i = (y * W + x) * 3; const r = data[i] / 255, g = data[i + 1] / 255; const c = Math.max(0, Math.min(1, (r - g) / 0.735)); return Math.max(c, 1 - g - 0.765 * c) }
const rows = []
for (let y = 0; y < H; y++) { let l = -1, r = -1; for (let x = 0; x < W; x++) if (ink(x, y) > 0.06) { if (l < 0) l = x; r = x } rows.push([l, r]) }
const top = rows.findIndex(([l]) => l >= 0), bottom = H - 1 - [...rows].reverse().findIndex(([l]) => l >= 0)
process.stdout.write(`size ${W}x${H}  top ${top}  bottom ${bottom}  length ${bottom - top}` + '\n')
for (let y = top; y <= bottom; y += step) {
  const [l, r] = rows[y]
  // Inner extents: first gap run of white from the centre outwards, to see where the body edge sits under a fin.
  const mid = Math.round((l + r) / 2)
  process.stdout.write(`y ${String(y).padStart(4)} s ${((y - top) / (bottom - top)).toFixed(3)}  left ${String(l).padStart(4)}  right ${String(r).padStart(4)}  mid ${mid}  half ${((r - l) / 2 / (bottom - top)).toFixed(3)}` + '\n')
}
