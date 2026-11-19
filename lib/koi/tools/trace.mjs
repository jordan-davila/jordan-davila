import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import ts from 'typescript'

const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'koi-trace-'))
try {
  for (const name of ['sim', 'manners', 'tuning']) {
    const source = await fs.readFile(new URL(`../${name}.ts`, import.meta.url), 'utf8').catch(() => null)
    if (!source) continue
    const js = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText.replace(/from '\.\/(\w+)'/g, "from './$1.mjs'")
    await fs.writeFile(path.join(dir, `${name}.mjs`), js)
  }
  const { createKoi } = await import(pathToFileURL(path.join(dir, 'sim.mjs')))
  const { createManners } = await import(pathToFileURL(path.join(dir, 'manners.mjs')))
  const koi = createKoi({ seed: 26, length: 320 }, { x: 100, y: 400 }, 0)
  const manners = createManners(26)
  const spots = [0, 1, 2].map((id) => ({ key: { id }, x: 400 + id * 350, y: 320 + id * 120, size: 320, loiter: 86.4, weight: 1, heading: id ? null : 0, hold: id === 0, inView: true, centre: 300 }))
  const rows = []
  let pellets = []
  for (let step = 0; step < 3000; step++) {
    spots[1].x = 750 + Math.sin(step / 200) * 80
    if (step % 600 === 250) pellets.push({ id: step, x: 850, y: 400 })
    const m = manners.update({ dt: 1 / 60, spots, boxes: [{ l: 500, t: 100, r: 700, b: 200 }], viewX: 0, viewY: 0, viewW: 1440, viewH: 900, scrolled: step >= 600 && step < 620 ? 0.01 : 0, state: koi.state, length: 320, busy: pellets.length > 0 })
    const state = koi.step({ dt: 1 / 60, target: { x: m.x, y: m.y }, loiter: koi.state.mode === 'travel' ? m.disc : m.loiter, view: { x: 0, y: 0, w: 1440, h: 900 }, pointer: step >= 1000 && step < 1060 ? { x: 200 + (step - 1000) * 20, y: 400, vx: 1200, vy: 0 } : null, pellets, obstacles: [], calm: false, rest: m.rest, straighten: m.straighten })
    rows.push(JSON.parse(JSON.stringify({ step, manners: m, state }, (_key, value) => value instanceof Float32Array ? Array.from(value) : value)))
    for (const event of state.events) if (event.type === 'eat') pellets = pellets.filter((p) => p.id !== event.id)
  }
  const json = JSON.stringify(rows)
  if (process.argv[2]) await fs.writeFile(process.argv[2], json)
  else process.stdout.write(json)
} finally { await fs.rm(dir, { recursive: true, force: true }) }
