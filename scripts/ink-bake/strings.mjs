import { ja, kanjiNumber } from '../../content/japanese.ts'

/** Every string the bake needs, keyed by plate group, printed as JSON for bake.py. */
const strings = {
  titles: ja.titles,
  person: ja.person,
  lines: ja.lines,
  checks: ja.checks,
  poster: ja.poster,
  long: { bio1: ja.long.bio1, bio2: ja.long.bio2, highlights: ja.long.highlights },
  numbers: Object.fromEntries(Array.from({ length: 24 }, (_, i) => [i + 1, kanjiNumber(i + 1)])),
}

process.stdout.write(JSON.stringify(strings))
