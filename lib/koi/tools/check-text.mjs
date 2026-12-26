import { execFileSync } from 'node:child_process'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import ts from 'typescript'

// How often the koi lies under small text on a page with an authored path.
// usage: node lib/koi/tools/check-text.mjs <session> <w>x<h>[,<w>x<h>…] [--live] [--small 24] [--json <file>]
// Uses the session's own Helium tab, already open on the page. Without --live the koi's body is laid along the built
// path at every 8 px of scroll (where it swims in passing) and where it rests after a stop there; --live steps through
// the page, lets the koi settle and reads window.__koi.info.under and the text boxes.
const [session, sizes = '1440x900', ...flags] = process.argv.slice(2)
const flag = (name) => { const i = flags.indexOf(name); return i < 0 ? null : flags[i + 1] ?? '' }
const live = flags.includes('--live'), SMALL = Number(flag('--small') ?? 24), json = flag('--json')
const ab = (...command) => execFileSync('agent-browser', ['--session', session, '--cdp', '9223', '--pin-tab', ...command], { encoding: 'utf8', timeout: 40000, maxBuffer: 1 << 26 }).trim()
const say = (line) => process.stdout.write(`${line}\n`)
const evaluate = (code) => { const out = JSON.parse(ab('eval', code)); try { return JSON.parse(out) } catch { return out } }

const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'koi-text-'))
for (const name of ['manners', 'path', 'tuning', 'rig', 'sim']) {
  const source = await fs.readFile(new URL(`../${name}.ts`, import.meta.url), 'utf8')
  const js = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText
    .replace(/from '\.\/([\w.]+)\.json'/g, "from './$1.json' with { type: 'json' }").replace(/from '\.\/(\w+)'/g, "from './$1.mjs'")
  await fs.writeFile(path.join(dir, `${name}.mjs`), js)
}
await fs.copyFile(new URL('../rig.gen.json', import.meta.url), path.join(dir, 'rig.gen.json'))
const { buildPath, bodyCost, PATH_TUNING } = await import(pathToFileURL(path.join(dir, 'path.mjs')))
const { bodyReach } = await import(pathToFileURL(path.join(dir, 'manners.mjs')))
await fs.rm(dir, { recursive: true, force: true })

// In the page: the path points, every line of text with its size, the opaque frames, the avoid boxes, all in the koi's space.
const LAYOUT = `(()=>{const space=document.querySelector('[data-koi-space]'),sr=space.getBoundingClientRect(),phone=!matchMedia('(min-width: 64rem) and (min-height: 36rem)').matches,axisX=sr.width>innerWidth*1.2
const box=r=>[r.left-sr.left,r.top-sr.top,r.right-sr.left,r.bottom-sr.top].map(n=>Math.round(n*10)/10)
const lines=[];const walk=document.createTreeWalker(document.body,4)
while(walk.nextNode()){const n=walk.currentNode,t=n.textContent.trim(),p=n.parentElement;if(!t||!p||p.closest('[aria-hidden="true"],script,style,noscript,.visually-hidden,.skip-link,dialog,[data-preloader],.preloader'))continue
const cs=getComputedStyle(p);if(cs.visibility==='hidden'||cs.display==='none')continue
const fixed=!!p.closest('.site-header,.book-dock,.sheet-progress'),range=document.createRange();range.selectNodeContents(n)
for(const r of range.getClientRects())if(r.width>1&&r.height>1)lines.push({t:t.slice(0,28),px:parseFloat(cs.fontSize),fixed,b:fixed?[r.left,r.top,r.right,r.bottom]:box(r)})}
const points=[...document.querySelectorAll('[data-koi-path]')].map(el=>{const r=el.getBoundingClientRect(),d=el.dataset,num=v=>{const x=parseFloat(v??'');return Number.isFinite(x)?x:null};return r.width||r.height?{x:r.left+r.width/2-sr.left,y:r.top+r.height/2-sr.top,at:num(phone?d.koiAtPhone??d.koiAt:d.koiAt),size:num(phone?d.koiSizePhone:d.koiSize),unit:phone&&d.koiUnit==='box'?r.height:null,heading:num(phone?d.koiHeadingPhone??d.koiHeading:d.koiHeading)}:null}).filter(Boolean)
return JSON.stringify({w:innerWidth,h:innerHeight,vw:document.documentElement.clientWidth/100,cw:document.documentElement.clientWidth,phone,axisX,scrollMax:document.documentElement.scrollHeight-innerHeight,scroll0:(axisX?-sr.left:-sr.top)-scrollY,points,lines,
panels:[...document.querySelectorAll('[data-panel]')].map(p=>({id:p.id,b:box(p.getBoundingClientRect())})),
frames:[...document.querySelectorAll('.frame')].map(f=>box(f.getBoundingClientRect())),
covers:[...document.querySelectorAll('[data-koi-cover]')].map(f=>box(f.getBoundingClientRect())),
avoid:[...document.querySelectorAll('[data-koi-avoid]')].filter(e=>!e.closest('.site-header')).map(e=>e.getBoundingClientRect()).filter(r=>r.width&&r.height).map(box)})})()`

const inside = (x, y, b) => x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3]
// Which small lines the visible part of a body touches: discs along the spine sampled as points, less those a frame covers.
const touched = (spine, L, lines, frames) => {
  const hit = new Set()
  spine.forEach(([x, y], i) => {
    const r = bodyReach(i / (spine.length - 1)) * L
    for (const l of lines) {
      const b = l.b, dx = Math.max(b[0] - x, 0, x - b[2]), dy = Math.max(b[1] - y, 0, y - b[3])
      if (Math.hypot(dx, dy) >= r) continue
      const px = Math.max(b[0], Math.min(b[2], x)), py = Math.max(b[1], Math.min(b[3], y))
      if (!frames.some((f) => inside(px, py, f))) hit.add(l.t)
    }
  })
  return hit
}
const spineAt = (P, s, L, out = { x: 0, y: 0, tx: 0, ty: 0 }) => Array.from({ length: 21 }, (_, i) => { P.sample(s - i / 20 * L * 0.985, out); return [out.x, out.y] })

const results = []
for (const size of sizes.split(',')) {
  const [w, h] = size.split('x')
  // Another tool on the same browser can reset the window size: set it again until the page has it.
  for (let i = 0; i < 4; i++) {
    ab('set', 'viewport', w, h)
    await new Promise((r) => setTimeout(r, 2500))
    if (evaluate('JSON.stringify([innerWidth,innerHeight].join("x"))') === size) break
    if (i === 3) throw new Error(`the tab does not take ${size}`)
  }
  evaluate(`(async()=>{sessionStorage.setItem('koi:first-dot','1');window.scrollTo(0,0);await new Promise(r=>setTimeout(r,900));return 1})()`)
  const D = evaluate(LAYOUT)
  let last = (D.phone ? 62 : 30) * D.vw
  const points = D.points.map((p) => { if (p.size) last = p.size * (p.unit ?? D.vw); return { x: p.x, y: p.y, at: p.at, size: last, heading: p.heading === null ? null : p.heading * Math.PI / 180 } })
  const view = D.axisX ? D.cw : D.h, P = buildPath(points, D.axisX ? 'x' : 'y', view, D.scroll0)
  const small = D.lines.filter((l) => !l.fixed && l.px < SMALL), nav = D.lines.filter((l) => l.fixed && l.px < SMALL), covers = [...D.frames, ...D.covers]
  const boxes = D.avoid.map((b) => ({ l: b[0], t: b[1], r: b[2], b: b[3] })), scratch = { x: 0, y: 0, tx: 0, ty: 0 }
  const panelAt = (u) => { const c = u + view / 2; let id = ''; for (const p of D.panels) if (c >= p.b[D.axisX ? 0 : 1]) id = p.id; return id }
  const where = new Map(), restWhere = new Map(), navWhere = new Map()
  const note = (map, u, names) => { for (const n of names) { const k = `${panelAt(u)}: ${n}`, e = map.get(k) ?? { from: u, to: u, n: 0 }; e.to = u; e.n++; map.set(k, e) } }
  let steps = 0, pass = 0, rest = 0, navs = 0, hidden = 0, longest = 0, streak = 0
  for (let scroll = 0; scroll <= D.scrollMax; scroll += 8) {
    const u = scroll + D.scroll0, s = P.target(u), L = P.sizeAt(s), spine = spineAt(P, s, L)
    const viewBox = D.axisX ? { x: u, y: 0, w: D.cw, h: D.h } : { x: 0, y: u, w: D.cw, h: D.h }
    steps++
    const hit = touched(spine, L, small, covers)
    if (hit.size) { pass++; note(where, u, hit) }
    const over = touched(spine, L, nav.map((l) => ({ t: l.t, b: [l.b[0] + viewBox.x, l.b[1] + viewBox.y, l.b[2] + viewBox.x, l.b[3] + viewBox.y] })), [])
    if (over.size) { navs++; note(navWhere, u, over) }
    // Out of sight: the whole body behind frames, or less than a sliver of it inside the view.
    const seen = spine.slice(0, 16).some(([x, y], i) => {
      const r = Math.max(0, bodyReach(i / 20) - 0.06) * L
      return inside(x, y, [viewBox.x - r, viewBox.y - r, viewBox.x + viewBox.w + r, viewBox.y + viewBox.h + r]) && !covers.some((f) => inside(x, y, f))
    })
    streak = seen ? 0 : streak + 8; if (!seen) hidden++; longest = Math.max(longest, streak)
    // The rest station, chosen as lib/koi/ride.ts chooses it.
    let at = s, least = Infinity
    if (bodyCost(P, s, 1, L, boxes, viewBox, PATH_TUNING.avoidPad, scratch) !== 0) {
      const win = PATH_TUNING.avoidWindow * view, step = 0.05 * L
      search: for (let k = 0; k * step * 0.5 <= 2 * win && k < 400; k++) for (const side of [1, -1]) {
        const c = Math.max(0, Math.min(P.total, s + side * k * step * (side === 1 ? 1 : 0.5)))
        if (Math.abs(c - s) > win) continue
        const cost = bodyCost(P, c, 1, L, boxes, viewBox, PATH_TUNING.avoidPad, scratch)
        if (cost === 0) { at = c; break search }
        if (cost + 0.05 * Math.abs(c - s) < least) { least = cost + 0.05 * Math.abs(c - s); at = c }
      }
    }
    const lies = touched(spineAt(P, at, L), L, small, covers)
    if (lies.size) { rest++; note(restWhere, u, lies) }
  }
  const pct = (n) => `${(100 * n / steps).toFixed(1)}%`
  const list = (map) => [...map].sort((a, b) => b[1].n - a[1].n).slice(0, 14).map(([k, e]) => `    ${k} @${Math.round(e.from)}-${Math.round(e.to)} (${e.n * 8}px)`).join('\n')
  const row = { size, passing: pct(pass), rest: pct(rest), nav: pct(navs), hidden: pct(hidden), longestHiddenPx: longest, minRadiusBL: +P.minRadiusBL.toFixed(2), monotonic: P.monotonic }
  say(JSON.stringify(row)); if (pass) say(`  in passing\n${list(where)}`); if (rest) say(`  at rest\n${list(restWhere)}`); if (navs) say(`  under the chrome\n${list(navWhere)}`)
  if (live) {
    // Step through the page, wait until the koi rides and rests, read what it is under.
    const read = `(()=>{const k=window.__koi,sr=document.querySelector('[data-koi-space]').getBoundingClientRect();return {u:scrollY,m:k.info.ride?.mode,sb:k.info.ride?.standby,under:k.info.under,by:k.info.underBy,box:k.info.underBox,L:k.info.length,p:Array.from(k.state.points,n=>Math.round(n))}})()`
    const stops = [], step = view * 0.3
    for (let y = 0; y <= D.scrollMax; y += step) stops.push(Math.round(y))
    let info = 0, text = 0, at = 0
    const names = new Map()
    for (let i = 0; i < stops.length; i += 4) {
      const got = evaluate(`(async()=>{for(let i=0;i<80&&!window.__koi?.info.ride;i++)await new Promise(r=>setTimeout(r,100));const out=[];for(const y of ${JSON.stringify(stops.slice(i, i + 4))}){window.scrollTo(0,y);const t=performance.now();let calm=0,was=null;for(;;){await new Promise(r=>setTimeout(r,120));const g=performance.now()-t,r=window.__koi.info.ride;const rests=r&&r.mode==='ride'&&r.standby>0.95&&was!==null&&Math.abs(r.s-was)<4;was=r?r.s:null;calm=rests?calm+1:0;if(g>1500&&calm>5||g>7000)break}out.push(${read})}return JSON.stringify(out)})()`)
      for (const g of got) {
        at++; if (g.under) info++
        const spine = []; for (let k = 0; k < g.p.length; k += 2) spine.push([g.p[k], g.p[k + 1]])
        const hit = touched(spine, g.L, small, covers)
        if (hit.size) { text++; note(names, g.u + D.scroll0, hit) }
      }
    }
    row.live = { stops: at, infoUnder: info, smallText: text }
    say(`  live: ${at} stops, info.under at ${info}, small text at ${text}`); if (text) say(list(names))
  }
  results.push({ ...row, layout: json ? { ...D, avoid: D.avoid } : undefined })
}
if (json) await fs.writeFile(json, JSON.stringify(results))
