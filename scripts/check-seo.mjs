// Checks what search engines, assistants and link previews see: node scripts/check-seo.mjs <base>
import sharp from 'sharp'

const base = (process.argv[2] ?? 'http://localhost:3426').replace(/\/$/, '')
const SITE = 'https://www.jordandavila.com'
const LEAST_WORDS = 30
const MOST_BYTES = 220 * 1024
const fails = []
const fail = (path, text) => fails.push(`${path}  ${text}`)

const decode = (s) => s.replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d))).replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
const plain = (s) => decode(s.replace(/<(script|style|template|noscript)\b[\s\S]*?<\/\1>/g, ' ').replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim()
const loose = (s) => s.replace(/[’‘]/g, "'").replace(/[\s:]+/g, '').toLowerCase()
const attr = (tag, name) => { const m = tag.match(new RegExp(`\\s${name}="([^"]*)"`)); return m ? decode(m[1]) : null }
const tags = (html, name) => html.match(new RegExp(`<${name}\\b[^>]*>`, 'g')) ?? []
const meta = (html, key) => { const tag = tags(html, 'meta').find((t) => attr(t, 'name') === key || attr(t, 'property') === key); return tag ? attr(tag, 'content') : null }
const local = (address) => address.replace(SITE, '') || '/'
const get = (path) => fetch(base + path, { redirect: 'manual' })
const each = async (items, run, width = 4) => { const queue = [...items]; await Promise.all(Array.from({ length: width }, async () => { while (queue.length) await run(queue.shift()) })) }

const sitemap = await (await get('/sitemap.xml')).text()
const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
listed.filter((address) => !address.startsWith(SITE)).forEach((address) => fail('/sitemap.xml', `foreign address ${address}`))
const paths = listed.map(local)
if (paths.length !== (sitemap.match(/<lastmod>/g) ?? []).length) fail('/sitemap.xml', 'an entry has no lastmod')

const pages = new Map()
await each(paths, async (path) => {
  const response = await get(path)
  if (response.status !== 200) return fail(path, `answers ${response.status}`)
  pages.set(path, await response.text())
})

const seen = { title: new Map(), description: new Map() }
const links = new Map()
const previews = new Map()
const ids = new Map()
const rows = []

for (const path of paths) {
  const html = pages.get(path)
  if (!html) continue
  ids.set(path, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => decode(m[1]))))
  const title = decode(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '')
  const description = meta(html, 'description') ?? ''
  for (const [kind, value] of [['title', title], ['description', description]]) {
    if (!value) fail(path, `no ${kind}`)
    else if (seen[kind].has(value)) fail(path, `${kind} repeats ${seen[kind].get(value)}`)
    else seen[kind].set(value, path)
  }

  const canonicals = tags(html, 'link').filter((t) => attr(t, 'rel') === 'canonical').map((t) => attr(t, 'href'))
  const own = path === '/' ? SITE : SITE + path
  if (canonicals.length !== 1 || canonicals[0].replace(/\/$/, '') !== own) fail(path, `canonical is ${canonicals.join(', ') || 'missing'}`)
  if ((meta(html, 'og:url') ?? '').replace(/\/$/, '') !== own) fail(path, `og:url is ${meta(html, 'og:url')}`)

  const heads = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => plain(m[1]))
  if (heads.length !== 1 || !heads[0]) fail(path, `${heads.length} h1`)

  const main = plain(html.match(/<main\b[^>]*>([\s\S]*)<\/main>/)?.[1] ?? '')
  const words = main.split(' ').length
  if (words < LEAST_WORDS) fail(path, `only ${words} words in the HTML`)

  for (const key of ['og:title', 'og:description', 'twitter:card', 'twitter:image', 'og:image:alt']) if (!meta(html, key)) fail(path, `no ${key}`)
  const preview = meta(html, 'og:image')
  if (!preview) fail(path, 'no preview image')
  else if (previews.has(preview)) fail(path, `preview image repeats ${previews.get(preview)}`)
  else previews.set(preview, path)

  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1])
  if (blocks.length !== 1) fail(path, `${blocks.length} JSON-LD blocks`)
  const types = []
  for (const block of blocks) {
    let data
    try { data = JSON.parse(block) } catch { fail(path, 'JSON-LD does not parse'); continue }
    const defined = new Set()
    const wanted = []
    const walk = (node) => {
      if (Array.isArray(node)) return node.forEach(walk)
      if (!node || typeof node !== 'object') return
      if (node['@id']) {
        if (Object.keys(node).length > 1) defined.add(node['@id'])
        else wanted.push(node['@id'])
      }
      if (typeof node.image === 'string') previews.set(node.image, previews.get(node.image) ?? path)
      for (const key of ['url', 'item']) if (typeof node[key] === 'string' && node[key].startsWith(SITE)) links.set(local(node[key]), links.get(local(node[key])) ?? path)
      Object.values(node).forEach(walk)
    }
    walk(data)
    wanted.filter((id) => !defined.has(id)).forEach((id) => fail(path, `JSON-LD points at missing ${id}`))
    for (const node of data['@graph']) {
      types.push(node['@type'])
      if (node['@type'] === 'CreativeWork' && !loose(main).includes(loose(node.description))) fail(path, 'the project description is not in the HTML')
    }
  }

  for (const tag of tags(html, 'a')) {
    const href = attr(tag, 'href')
    if (!href) { fail(path, 'a link without an address'); continue }
    if (href.startsWith('#')) links.set(path + href, path)
    else if (href.startsWith('/') || href.startsWith(SITE)) links.set(local(href), links.get(local(href)) ?? path)
  }
  rows.push([path, String(words), types.filter((type) => !['Person', 'WebSite', 'BreadcrumbList'].includes(type)).join(' '), title])
}

await each(links, async ([href, from]) => {
  const [address, hash] = href.split('#')
  if (!pages.has(address)) {
    const { status } = await get(address)
    if (status !== 200) return fail(from, `link to ${href} answers ${status}`)
  } else if (hash && !ids.get(address)?.has(decodeURIComponent(hash))) fail(from, `link to ${href}: no such id`)
})

let heaviest = 0
await each(previews, async ([address, from]) => {
  const response = await get(local(address))
  if (response.status !== 200) return fail(from, `image ${local(address)} answers ${response.status}`)
  const bytes = Buffer.from(await response.arrayBuffer())
  heaviest = Math.max(heaviest, bytes.length)
  const { width, height } = await sharp(bytes).metadata()
  if (bytes.length > MOST_BYTES) fail(from, `image ${local(address)} is ${Math.round(bytes.length / 1024)} KB`)
  if (!address.endsWith('/jordan-davila.jpg') && (width !== 1200 || height !== 630)) fail(from, `image ${local(address)} is ${width}x${height}`)
})

const robots = await (await get('/robots.txt')).text()
const open = !/Disallow: \/\s*$/m.test(robots)
if (open && !robots.includes(`Sitemap: ${SITE}/sitemap.xml`)) fail('/robots.txt', 'no www sitemap address')
if (open) for (const [path, html] of pages) if (/noindex/.test(meta(html, 'robots') ?? '')) fail(path, 'noindex')

const llms = await (await get('/llms.txt')).text()
const linked = [...llms.matchAll(/^- \[[^\]]+\]\(([^)]+)\)/gm)].map((m) => local(m[1]))
paths.filter((path) => !linked.includes(path)).forEach((path) => fail('/llms.txt', `does not list ${path}`))
for (const [, address, block] of llms.matchAll(/^\*\*[^*]+\*\* \(([^)]+)\): ([\s\S]*?)(?=\n\n(?!- ))/gm)) {
  const text = loose(plain(pages.get(local(address)) ?? ''))
  for (const line of block.split('\n').map((l) => l.replace(/^- /, '')).filter(Boolean)) if (!text.includes(loose(line))) fail('/llms.txt', `not on ${local(address)}: ${line}`)
}
if ((await get('/no-such-page')).status !== 404) fail('/no-such-page', 'does not answer 404')

const width = Math.max(...rows.map(([path]) => path.length))
rows.forEach(([path, words, types, title]) => process.stdout.write(`${path.padEnd(width)}  ${words.padStart(5)} words  ${types.padEnd(24)}  ${title}\n`))
process.stdout.write(`\n${pages.size} pages, ${links.size} links, ${previews.size} images (largest ${Math.round(heaviest / 1024)} KB), indexing ${open ? 'on' : 'off'}\n`)
if (fails.length) {
  process.stdout.write(`\n${fails.length} problems\n${[...new Set(fails)].sort().join('\n')}\n`)
  process.exit(1)
}
process.stdout.write('0 problems\n')
