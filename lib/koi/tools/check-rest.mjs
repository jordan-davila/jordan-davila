import { execFileSync } from 'node:child_process'

// Uses the already-owned Helium tab. Never opens a browser or changes saved tweaks.
const args = ['--session', 'v26-koi', '--cdp', '9223', '--pin-tab']
const ab = (...command) => execFileSync('agent-browser', [...args, ...command], { encoding: 'utf8', timeout: 30000 }).trim()
const evaluate = (code) => JSON.parse(ab('eval', code))
const pose = `({x:__koi.state.points[0],y:__koi.state.points[1],heading:__koi.state.heading,ride:__koi.info.ride,scroll:scrollY})`
const sample = (y, seconds) => evaluate(`(async()=>{${y === null ? '' : `scrollTo(0,${y});`} await new Promise(r=>setTimeout(r,${seconds * 1000})); return ${pose}})()`)
const compare = (name, a, b, px = 30, rad = .25) => {
  const distance = Math.hypot(a.x - b.x, a.y - b.y)
  const heading = Math.abs(Math.atan2(Math.sin(a.heading - b.heading), Math.cos(a.heading - b.heading)))
  const result = { name, distance, heading, pass: distance <= px && heading <= rad && b.ride.dir === 1 && b.ride.mode === 'ride', a, b }
  process.stdout.write(JSON.stringify(result) + '\n')
  return result.pass
}
let passed = true
const route = process.argv[2] ?? '/'
if (!evaluate("new URL(location.href).searchParams.get('agent') === 'v26-koi'")) throw new Error('Select the owned v26-koi tab before running this check')
ab('open', `http://localhost:3426${route}?agent=v26-koi&tweaks=0&preload=0`)
evaluate("document.documentElement.dataset.agentDriven=''; sessionStorage.setItem('koi:first-dot','1'); true")
const fresh = sample(0, 5)
const end = evaluate('document.documentElement.scrollHeight-innerHeight')
for (const target of route === '/' ? [800, 3000, 9000, end] : [1800]) {
  sample(target, 3)
  passed = compare(`${route} return ${target}`, fresh, sample(0, 5)) && passed
}
if (route === '/') {
  // Seeded random positions, reproducible across runs.
  let seed = 26
  for (let n = 0; n < 5; n++) {
    seed = (1664525 * seed + 1013904223) >>> 0
    const y = Math.round(end * (.1 + .8 * seed / 4294967296))
    sample(Math.max(0, y - 1200), 3)
    const forward = sample(y, 5)
    sample(Math.min(end, y + 1200), 3)
    passed = compare(`station ${y}`, forward, sample(y, 5), 40, .3) && passed
  }
}
const errors = ab('errors')
passed = passed && !errors
process.stdout.write(JSON.stringify({ route, passed, errors }) + '\n')
process.exitCode = passed ? 0 : 1
