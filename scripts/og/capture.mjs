// Captures the preview images of every page and project from the real heroes in Helium.
// node scripts/og/capture.mjs [--base http://localhost:3426] [--session v26-search] [--sheet <file.jpg>] [id ...]
import { execFile } from 'node:child_process'
import { mkdir, readFile, rm, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'
import sharp from 'sharp'

const run = promisify(execFile)
const args = process.argv.slice(2)
const option = (name, fallback) => { const i = args.indexOf(`--${name}`); return i < 0 ? fallback : args.splice(i, 2)[1] }
const base = option('base', 'http://localhost:3426')
const session = option('session', 'v26-search')
const sheet = option('sheet', '')
const app = new URL('../../', import.meta.url).pathname
const out = join(app, 'public/og')
const raw = join(tmpdir(), 'v26-og')
const WIDTH = 1200
const HEIGHT = 630
const MOST_BYTES = 200 * 1024
const SETTLE = 6500

const slugs = [...(await readFile(join(app, 'content/projects.ts'), 'utf8')).matchAll(/^    slug: '([^']+)'/gm)].map((m) => m[1])
const routes = {
  home: '/', sites: '/sites', check: '/sites/check', 'ai-agents': '/ai-agents', work: '/work', about: '/about', healthcare: '/healthcare', contact: '/contact', privacy: '/privacy',
  ...Object.fromEntries(slugs.map((slug) => [slug, `/work/${slug}`])),
}
const wanted = args.length ? args : Object.keys(routes)

const STYLE = `
html { scrollbar-width: none !important; }
body { overflow: hidden !important; }
.skip-link, .site-header, .site-footer, .book-dock, .feed-cursor, .sheet-progress, .chapter-nav, nextjs-portal,
.hero__cue, .a-hero__text > :not(h1), .a-body { display: none !important; }
.hero__text { bottom: 48px !important; left: 48px !important; }
.hero__standfirst { font-size: 46px !important; }
.a-page { padding: 0 !important; }
.a-hero { height: ${HEIGHT}px !important; padding: 0 !important; margin: 0 !important; overflow: clip; }
.a-hero .a-hero__art { position: absolute !important; inset: 14px 0 auto !important; height: calc(${HEIGHT}px - 14px - var(--og-words, 190px)) !important; min-height: 0 !important; margin: 0 !important; }
.a-page--sites .a-hero__art, .a-page--work .a-hero__art { --a-crop-share: 1 !important; }
.a-page--sites .a-hero__art { --a-sun-x: 31% !important; }
.a-page--check .a-hero__art .a-hero__portrait { top: 0 !important; width: calc(100cqh * 2 / 3) !important; height: 100cqh !important; }
.a-hero .a-hero__text { position: absolute !important; inset: auto 0 44px !important; padding: 0 50px !important; margin: 0 !important; }
.a-hero h1 { max-width: 1100px !important; margin: 0 !important; text-wrap: balance; line-height: 1.08 !important; }
.a-hero h1 .a-title__line { display: inline !important; padding: 0 !important; white-space: normal !important; }
`

// The title takes the largest size that sets it on two lines at most, and the painting the height that is left.
const COMPOSE = `(() => {
  document.documentElement.setAttribute('data-agent-driven', 'off')
  const style = document.createElement('style')
  style.textContent = ${JSON.stringify(STYLE)}
  document.head.appendChild(style)
  const title = document.querySelector('.a-hero h1')
  if (title) {
    const long = title.classList.contains('a-hero__sentence')
    let size = long ? 70 : 92
    const lines = () => { const range = document.createRange(); range.selectNodeContents(title); const tops = new Set([...range.getClientRects()].map((r) => Math.round(r.top / (size * 0.5)))); return tops.size }
    const set = () => title.style.setProperty('font-size', size + 'px', 'important')
    set()
    while (size > 44 && (lines() > 2 || title.scrollWidth > 1100)) { size -= 2; set() }
    document.querySelector('.a-hero').style.setProperty('--og-words', Math.ceil(title.getBoundingClientRect().height + 44 + 14) + 'px')
  }
  // The brush line under the standfirst is measured again when the hero changes size.
  document.querySelector('.hero')?.style.setProperty('padding-bottom', '1px')
  scrollTo(0, 0)
  dispatchEvent(new Event('resize'))
  return title ? title.style.fontSize : 'home'
})()`

const ab = async (...rest) => (await run('agent-browser', ['--session', session, '--cdp', '9223', '--pin-tab', ...rest], { timeout: 45_000 })).stdout.trim()
const wait = (ms) => new Promise((done) => setTimeout(done, ms))

await mkdir(out, { recursive: true })
await mkdir(raw, { recursive: true })
// The session may only drive its own tab: the one it opened with its name in the address. A tab the proxy no longer keeps rendering is replaced.
const mine = `agent=${session}`
const own = async () => {
  const address = await ab('eval', 'location.href')
  if (!address.includes(mine) && !address.includes('about:blank')) throw new Error(`session ${session} holds a tab that is not its own: ${address}`)
  if ((await ab('eval', 'document.visibilityState')).includes('visible')) return
  const old = (await ab('tab', 'list')).split('\n').find((line) => line.startsWith('→') && line.includes(mine))?.match(/\[(t\d+)\]/)?.[1]
  await ab('tab', 'new', `${base}/icon.svg?${mine}`)
  if (old) await ab('tab', 'close', old)
}
const steady = async (task, tries = 3) => {
  for (let i = 1; ; i++) {
    try { return await task() } catch (error) {
      if (i === tries || /not its own/.test(error.message)) throw error
      await wait(8000)
    }
  }
}

const failed = []
for (const id of wanted) {
  if (!routes[id]) { failed.push(`${id}: no such page`); continue }
  if ((await fetch(base + routes[id])).status !== 200) { failed.push(`${id}: the page does not answer`); continue }
  const shot = join(raw, `${id}.png`)
  let size = ''
  try {
    await steady(async () => {
      await own()
      await ab('set', 'viewport', String(WIDTH), String(HEIGHT), '2')
      await ab('open', `${base}${routes[id]}?tweaks=0&preload=0&agent=${session}`)
      size = await ab('eval', COMPOSE)
      await wait(SETTLE)
      const ink = await ab('eval', "document.documentElement.dataset.ink + ' ' + document.documentElement.dataset.koi")
      if (!ink.includes('on on')) throw new Error(`the ink stage is ${ink}`)
      await ab('screenshot', shot)
    })
  } catch (error) { failed.push(`${id}: ${error.message.split('\n').slice(0, 2).join(' ')}`); break }
  let quality = 86
  let image
  do {
    image = await sharp(shot).resize(WIDTH, HEIGHT).jpeg({ quality, mozjpeg: true, chromaSubsampling: '4:4:4' }).toBuffer()
    quality -= 4
  } while (image.length > MOST_BYTES && quality > 40)
  await writeFile(join(out, `${id}.jpg`), image)
  process.stdout.write(`${id}  title ${size}  ${Math.round(image.length / 1024)} KB  quality ${quality + 4}\n`)
}

// The picture of the person in the structured data: the ink portrait of the About page on paper.
await sharp({ create: { width: 1000, height: 1000, channels: 3, background: '#fafafa' } })
  .composite([{ input: await sharp(join(app, 'public/ink/paint-about-hero.webp')).trim().resize(860, 860, { fit: 'inside' }).toBuffer(), gravity: 'centre' }])
  .jpeg({ quality: 86, mozjpeg: true })
  .toFile(join(out, 'jordan-davila.jpg'))

if (sheet) {
  const ready = []
  for (const id of [...Object.keys(routes), 'jordan-davila']) if (await stat(join(out, `${id}.jpg`)).catch(() => null)) ready.push(id)
  const [columns, w, h, gap] = [4, 400, 210, 10]
  const cells = await Promise.all(ready.map(async (id, i) => ({
    input: await sharp(join(out, `${id}.jpg`)).resize(w, h, { fit: 'contain', background: '#fafafa' }).toBuffer(),
    left: gap + (i % columns) * (w + gap),
    top: gap + Math.floor(i / columns) * (h + gap),
  })))
  await sharp({ create: { width: gap + columns * (w + gap), height: gap + Math.ceil(ready.length / columns) * (h + gap), channels: 3, background: '#c33' } }).composite(cells).jpeg({ quality: 88 }).toFile(sheet)
}
await rm(raw, { recursive: true, force: true })
if (failed.length) { process.stderr.write(`${failed.join('\n')}\n`); process.exit(1) }
