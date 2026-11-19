import { registerHooks } from 'node:module'
import { readFileSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import path from 'node:path'
import assert from 'node:assert/strict'
import ts from 'typescript'

const root = fileURLToPath(new URL('../../../', import.meta.url))
registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith('@/')) return { url: pathToFileURL(path.join(root, specifier.slice(2) + '.ts')).href, shortCircuit: true }
    if (specifier.startsWith('.') && context.parentURL?.endsWith('.ts')) return { url: new URL(specifier + (path.extname(specifier) ? '' : '.ts'), context.parentURL).href, shortCircuit: true }
    return next(specifier, context)
  },
  load(url, context, next) {
    if (url.endsWith('.json')) return { format: 'module', source: 'export default ' + readFileSync(fileURLToPath(url), 'utf8'), shortCircuit: true }
    if (url.endsWith('.ts')) return { format: 'module', source: ts.transpileModule(readFileSync(fileURLToPath(url), 'utf8'), { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText, shortCircuit: true }
    return next(url, context)
  },
})
const sections = await Promise.all(['ink', 'koi', 'scroll', 'night', 'preloader'].map(async (name) => (await import(pathToFileURL(path.join(root, 'lib/tweaks/sections', name + '.ts')))).section))
const all = sections.flatMap((section) => section.groups.flatMap((group) => group.controls))
assert.equal(new Set(all.map((c) => c.id)).size, all.length, 'unique control ids')
const { INK_TUNING } = await import(new URL('../../ink/tuning.ts', import.meta.url))
const { KOI_TUNING } = await import(new URL('../tuning.ts', import.meta.url))
const { SCROLL_TUNING } = await import(pathToFileURL(path.join(root, 'lib/scroll.ts')))
const { NIGHT_TUNING } = await import(pathToFileURL(path.join(root, 'lib/ink/night.ts')))
const { PRELOAD_TUNING } = await import(pathToFileURL(path.join(root, 'lib/ink/preload.ts')))
const { STAGE_TUNING } = await import(new URL('../stage.ts', import.meta.url))
const checks = [
  ['ink.pin', 0.2, () => INK_TUNING.pin], ['ink.painting.soft', 0.2, () => INK_TUNING.kinds.painting.soft], ['ink.density', 0.7, () => INK_TUNING.density],
  ['koi.size', 1.5, () => KOI_TUNING.size], ['koi.crown', '#3366cc', () => KOI_TUNING.crown], ['koi.acceleration', 5, () => KOI_TUNING.acceleration],
  ['scroll.duration', 2, () => SCROLL_TUNING.duration], ['scroll.sun', 0.5, () => SCROLL_TUNING.sun], ['scroll.keyboardStep', 0.2, () => SCROLL_TUNING.keyboardStep],
  ['night.stars', 0.4, () => NIGHT_TUNING.stars], ['night.brightness', 0.8, () => NIGHT_TUNING.brightness], ['night.desktopTo', 0.6, () => NIGHT_TUNING.desktopTo],
  ['preloader.draw', 2, () => PRELOAD_TUNING.draw], ['preloader.hold', 6, () => PRELOAD_TUNING.hold], ['preloader.entrySpeed', 2, () => STAGE_TUNING.preSpeed],
]
const measured = []
for (const [id, value, read] of checks) {
  const control = all.find((c) => c.id === id)
  assert.ok(control?.apply?.engine, id)
  control.apply.engine(value)
  assert.equal(read(), value, id)
  measured.push({ id, applied: value, read: read() })
  control.apply.engine(control.default)
  assert.equal(read(), control.default, id + ' reset')
}
for (const c of all) if (c.type === 'range') {
  assert.ok(c.default >= c.min && c.default <= c.max, c.id + ' default in bounds')
  if (c.wild) assert.ok(c.wild[0] >= c.min && c.wild[1] <= c.max && c.wild[1] >= c.wild[0], c.id + ' wild bounds')
}
process.stdout.write(JSON.stringify({ sections: sections.map((s) => ({ id: s.id, count: s.groups.reduce((n, g) => n + g.controls.length, 0), ids: s.groups.flatMap((g) => g.controls.map((c) => c.id)) })), measured }, null, 2))
