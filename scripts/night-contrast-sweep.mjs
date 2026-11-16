// Usage: node scripts/night-contrast-sweep.mjs [session=v26-fix] in an existing Helium tab at /?agent=<session>&preload=0&probe=1.
import { execFileSync, spawn } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const session = process.argv[2] || 'v26-fix'
const run = (...args) => execFileSync('agent-browser', ['--session', session, '--cdp', '9222', '--pin-tab', ...args], { encoding: 'utf8', timeout: 20000 }).trim()
const evaluate = (source) => {
  const raw = run('eval', source)
  const value = JSON.parse(raw)
  return typeof value === 'string' ? JSON.parse(value) : value
}
const ready = evaluate('JSON.stringify({url:location.href,probe:typeof window.__nightProbe,ink:document.documentElement.dataset.ink})')
if (!ready.url.includes(`agent=${session}`) || ready.probe !== 'function') throw new Error('Use your existing marked home tab with preload=0&probe=1. This script never opens or switches tabs.')
if (ready.ink !== 'on') throw new Error('WebGL stage unavailable. Restart Helium through its normal launcher, reopen your one marked tab, then rerun. No contrast result was measured.')
const keeper = spawn(process.execPath, [fileURLToPath(new URL('../../../catalog/_shared/keep-visible.mjs', import.meta.url)), '--match', `agent=${session}`, '--for', '600'], { stdio: 'ignore' })
const results = []
try {
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    run('set', 'viewport', String(width), String(height))
    const range = evaluate(`(async()=>{await new Promise(r=>setTimeout(r,700));const p=document.querySelector('#galaxy'),b=p.getBoundingClientRect(),side=document.documentElement.dataset.sheet==='sideways';const start=side?p.offsetLeft:b.top+scrollY;return JSON.stringify({from:Math.max(0,start-(side?innerWidth:innerHeight)),to:Math.min(document.documentElement.scrollHeight-innerHeight,start+(side?b.width:b.height)),side});})()`)
    for (const direction of ['forward', 'back']) {
      const steps = []
      for (let i = 0; i < 40; i++) {
        const share = direction === 'forward' ? i / 39 : 1 - i / 39
        const y = range.from + (range.to - range.from) * share
        const sample = evaluate(`(async()=>{window.scrollTo({top:${y},behavior:'instant'});await new Promise(r=>setTimeout(r,350));return JSON.stringify(await window.__nightProbe());})()`)
        if (sample.error) throw new Error(sample.error)
        steps.push(sample)
      }
      const measured = steps.filter((s) => s.minimum !== null)
      const minimum = measured.length ? Math.min(...measured.map((s) => s.minimum)) : null
      results.push({ width, height, direction, minimum, steps })
      process.stdout.write(`${width}x${height} ${direction}: ${minimum === null ? 'NO TEXT SAMPLES' : `${minimum.toFixed(3)}:1`} (${steps.length} positions)\n`)
    }
  }
  const output = fileURLToPath(new URL('../../../catalog/version-26/review/fix-night-contrast.json', import.meta.url))
  writeFileSync(output, JSON.stringify(results, null, 2))
  process.stdout.write(`${output}\n`)
  if (results.some((r) => r.minimum === null || r.minimum < 4.5)) process.exitCode = 1
} finally {
  keeper.kill()
}
