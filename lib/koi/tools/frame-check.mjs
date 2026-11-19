import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'

const session = 'v26-engines'
const run = (...args) => execFileSync('agent-browser', ['--session', session, '--cdp', '9222', '--pin-tab', ...args], { encoding: 'utf8', timeout: 90000 }).trim()
const evaluate = (source) => { const result = JSON.parse(run('eval', source)); return typeof result === 'string' ? JSON.parse(result) : result }
const current = evaluate('JSON.stringify({url:location.href})')
if (!current.url.includes('agent=v26-engines')) throw new Error('Use the existing owned engine tab')
run('set', 'viewport', '1440', '900')
const results = []
for (let pair = 0; pair < 3; pair++) for (const port of [3436, 3426]) {
  run('open', `http://localhost:${port}/?agent=${session}&preload=0`)
  run('wait', '--fn', '!!window.__koi?.state && document.fonts.status === "loaded"')
  evaluate('sessionStorage.setItem("koi:first-dot", "1"); true')
  const result = evaluate(`new Promise(resolve=>{let n=0;const samples=[];const frame=()=>{if(n++>=720)samples.push(window.__koi.perf.ms);if(n<1080)requestAnimationFrame(frame);else{const sorted=[...samples].sort((a,b)=>a-b);resolve({mean:samples.reduce((a,b)=>a+b,0)/samples.length,median:sorted[Math.floor(sorted.length/2)],min:sorted[0],max:sorted.at(-1),resting:window.__koi.info.resting,pellets:window.__koi.info.pellets,viewport:[innerWidth,innerHeight],scroll:scrollY})}};requestAnimationFrame(frame)})`)
  results.push({ pair, port, ...result })
  process.stdout.write(JSON.stringify(results.at(-1)) + '\n')
}
if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(results, null, 2))
