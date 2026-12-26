// Smaller copies of every plate, a content hash per plate, and the compact manifest the browser gets.
// Run after a bake: `pnpm ink:sizes` (or `node scripts/ink-bake/variants.mjs --only title-,num-`).
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, readdirSync, statSync, unlinkSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import sharp from 'sharp'
import { arrivalWidth, kindOf, sizedUrl, widthsOf } from '../../lib/ink/sizes.ts'

const root = join(import.meta.dirname, '../..')
const folder = join(root, 'public/ink'), manifest = join(folder, 'plates.json'), compact = join(root, 'lib/ink/plates.gen.ts')
const at = process.argv.indexOf('--only'), only = at > 0 ? process.argv[at + 1].split(',') : null

// Bump when a setting below changes: it is part of every hash, so every copy is made again and every address changes.
const RECIPE = 'r1'
const GLYPH = { quality: 80, alphaQuality: 78 }, WASH = { quality: 78, alphaQuality: 78 }, PAINTING = { quality: 82, alphaQuality: 82 }
const INK = { kanji: GLYPH, inscription: GLYPH, stamp: GLYPH, ground: GLYPH, texture: WASH, painting: PAINTING }
// Writing keeps an exact arrival map: its fronts are thin. The others are wide and ragged, so a small error never shows.
const EXACT = new Set(['kanji', 'inscription', 'stamp'])

const plates = JSON.parse(readFileSync(manifest, 'utf8'))
const fileOf = (url) => join(root, 'public', url.split('?')[0])
const jobs = [], wanted = new Set()

for (const [id, plate] of Object.entries(plates)) {
  const arrivalW = arrivalWidth(plate.ink, plate.w)
  // The browser rebuilds an entry from its id, so an id that breaks the naming must stop the run.
  if (kindOf(id) !== plate.kind || plate.arrival !== `/ink/${id}.arrival.webp` || (plate.ink ?? null) !== (plate.kind === 'bleed' ? null : `/ink/${id}.webp`)) throw new Error(`${id} does not follow the naming in lib/ink/sizes.ts`)
  const hash = createHash('sha256').update(RECIPE).update(readFileSync(fileOf(plate.arrival)))
  if (plate.ink) hash.update(readFileSync(fileOf(plate.ink)))
  const v = hash.digest('hex').slice(0, 6), fresh = plate.v !== v
  Object.assign(plate, { v, widths: plate.ink ? widthsOf(plate.w) : [], arrivals: widthsOf(arrivalW) })
  const add = (url, width, make) => {
    const out = fileOf(sizedUrl(url, width))
    wanted.add(out)
    if (only ? only.some((prefix) => id.startsWith(prefix)) : fresh || !existsSync(out)) jobs.push(async () => { writeFileSync(out, await make()) })
  }
  for (const width of plate.widths) add(plate.ink, width, () => sharp(fileOf(plate.ink)).resize({ width, kernel: 'lanczos3' }).webp({ ...INK[plate.kind], effort: 6, exact: true }).toBuffer())
  for (const width of plate.arrivals) add(plate.arrival, width, () => {
    const map = sharp(fileOf(plate.arrival)).resize({ width, kernel: 'cubic' })
    return (EXACT.has(plate.kind) ? map.webp({ lossless: true, effort: 6 }) : map.webp({ quality: 88, effort: 6 })).toBuffer()
  })
}

sharp.concurrency(1)
let next = 0
await Promise.all(Array.from({ length: 4 }, async () => { while (next < jobs.length) await jobs[next++]() }))

// Copies left over from a plate or a width that no longer exists. Only files with a copy's name are ever removed.
let stale = 0
for (const name of readdirSync(folder)) if (/\.\d+\.webp$/.test(name) && !wanted.has(join(folder, name))) { unlinkSync(join(folder, name)); stale++ }

writeFileSync(manifest, `${JSON.stringify(plates, null, 2)}\n`)
const rows = Object.entries(plates).map(([id, p]) => `${id} ${p.w} ${p.h} ${p.v}`)
writeFileSync(compact, `// Written by scripts/ink-bake/variants.mjs from public/ink/plates.json. Do not edit.\n\n/** Every plate as "id width height hash". */\nexport const PLATE_ROWS =\n  '${rows.join(';')}'\n`)

const weight = [...wanted].reduce((sum, file) => sum + statSync(file).size, 0)
process.stdout.write(`${Object.keys(plates).length} plates, ${wanted.size} copies (${(weight / 1048576).toFixed(1)} MB), ${jobs.length} written, ${stale} removed` + "\n")
