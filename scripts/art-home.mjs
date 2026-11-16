import sharp from 'sharp'
import { mkdir, stat, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const app = fileURLToPath(new URL('../', import.meta.url))
const source = path.resolve(app, '../../archive/catalog/version-24/art')
const target = path.join(app, 'public/art')
const review = path.resolve(app, '../../archive/catalog/version-24/review')
await mkdir(review, { recursive: true })
const report = { assets: [], night: {}, stoneRows: [] }
for (const name of ['stones', 'ridge-far', 'ridge-near', 'night-edge', 'stars']) {
  const { data, info } = await sharp(path.join(source, `${name}.png`))
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
  const rgba = Buffer.alloc(info.width * info.height * 4)
  const rows = new Array(info.height).fill(0)
  const columns = new Array(info.width).fill(0)
  for (let y = 0; y < info.height; y++) {
    for (let x = 0; x < info.width; x++) {
      const i = (y * info.width + x) * info.channels
      const luma = (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255
      const alpha = name === 'stars' ? luma : 1 - luma
      const j = (y * info.width + x) * 4
      rgba[j] = name === 'stars' ? 244 : 14
      rgba[j + 1] = name === 'stars' ? 244 : 14
      rgba[j + 2] = name === 'stars' ? 242 : 15
      rgba[j + 3] = Math.round(alpha * 255)
      rows[y] += alpha / info.width
      columns[x] += alpha / info.height
    }
  }
  const output = name === 'night-edge' ? 'night-edge-alpha' : name
  const image = sharp(rgba, { raw: { width: info.width, height: info.height, channels: 4 } })
  await image
    .clone()
    .webp({ quality: 90, alphaQuality: 100 })
    .toFile(path.join(target, `${output}.webp`))
  report.assets.push({
    name: output,
    width: info.width,
    height: info.height,
    bytes: (await stat(path.join(target, `${output}.webp`))).size,
  })
  if (name === 'night-edge') {
    await image
      .clone()
      .flop()
      .webp({ quality: 90, alphaQuality: 100 })
      .toFile(path.join(target, 'night-edge-alpha-mirrored.webp'))
    report.assets.push({
      name: 'night-edge-alpha-mirrored',
      width: info.width,
      height: info.height,
      bytes: (await stat(path.join(target, 'night-edge-alpha-mirrored.webp'))).size,
    })
    report.night = Object.fromEntries(
      [0.02, 0.5, 0.98].map((threshold) => {
        const x = columns.findIndex((alpha) => alpha > threshold)
        return [threshold, { x: x < 0 ? null : x, share: x < 0 ? null : x / info.width }]
      }),
    )
  }
  if (name === 'stones') {
    report.stoneRows = rows.map((coverage, y) => {
      const xs = []
      for (let x = 0; x < info.width; x++) if (rgba[(y * info.width + x) * 4 + 3] > 51) xs.push(x)
      return {
        y,
        coverage: Number(coverage.toFixed(5)),
        left: xs[0] ?? null,
        right: xs.at(-1) ?? null,
      }
    })
  }
}
const bands = [
  [210, 255],
  [430, 490],
  [550, 610],
  [860, 910],
  [1040, 1090],
]
const minima = bands.map(([start, end]) => {
  let best = start
  let lowest = Infinity
  for (let y = start; y < end; y++) {
    const mean =
      report.stoneRows.slice(y - 8, y + 9).reduce((sum, row) => sum + row.coverage, 0) / 17
    if (mean < lowest) {
      lowest = mean
      best = y
    }
  }
  return best
})
const boundaries = [140, ...minima, 1416]
report.stoneMeasurement = {
  method: '17-row mean alpha coverage minima; edges at alpha > 0.2 on centre rows',
  boundaries,
  stones: boundaries.slice(0, -1).map((start, i) => {
    const y = Math.floor((start + boundaries[i + 1]) / 2)
    const row = report.stoneRows[y]
    return {
      id: `E${6 - i}`,
      source: { y, left: row.left, right: row.right },
      design: {
        y: 170 + (y * 630) / 1536,
        left: 510 + (row.left * 420) / 1024,
        right: 510 + (row.right * 420) / 1024,
      },
    }
  }),
}
if (report.night['0.98'].x === null)
  report.night['0.98'].note = 'Not reached; the solid begins at the drawn image end x=740.'
await writeFile(path.join(review, 'home-art-measurements.json'), JSON.stringify(report, null, 2))
process.stdout.write(`${JSON.stringify({ assets: report.assets, night: report.night }, null, 2)}\n`)
