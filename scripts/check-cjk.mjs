const origin = process.env.SITE_ORIGIN ?? 'http://localhost:3426'
const routes = ['/', '/work', '/work/zacapa-rum', '/work/galaxy-gravity', '/work/site-audits', '/websites', '/ai-agents', '/about', '/healthcare', '/contact', '/not-a-real-page']
const cjk = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u
const decode = (text) => text.replace(/&#(x[\da-f]+|\d+);?/gi, (_, value) => String.fromCodePoint(value[0].toLowerCase() === 'x' ? parseInt(value.slice(1), 16) : Number(value)))
let failed = false
for (const route of routes) {
  const response = await fetch(`${origin}${route}`)
  const html = await response.text()
  const document = html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '').replace(/<!--[\s\S]*?-->/g, '')
  const text = decode(document.replace(/<[^>]*>/g, ' '))
  const attributes = [...document.matchAll(/\b(?:alt|title|aria-label)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)].map((match) => decode(match[1] ?? match[2]))
  const hasCjk = cjk.test(text) || attributes.some((value) => cjk.test(value))
  const expected = route === '/not-a-real-page' ? 404 : 200
  const ok = !hasCjk && response.status === expected
  failed ||= !ok
  process.stdout.write(`${ok ? 'PASS' : 'FAIL'} ${route}: HTTP ${response.status}, CJK ${hasCjk ? 'found' : 'absent'}\n`)
}
if (failed) process.exitCode = 1
