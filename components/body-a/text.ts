const NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI']

const TITLE_LINES: Record<string, readonly string[]> = {
  'Terribooks': ['Terribooks'],
  'Blocky Skies and Even Monkeys Count': ['Blocky Skies', 'and Even', 'Monkeys Count'],
  'Guinness.com': ['Guinness.com'],
  'Smirnoff.com': ['Smirnoff.com'],
  'Diageo Rare & Exceptional': ['Diageo', 'Rare &', 'Exceptional'],
  'Ketel One': ['Ketel One'],
  'Johnnie Walker Walk Beyond': ['Johnnie Walker', 'Walk Beyond'],
  'The Bar Spain': ['The Bar', 'Spain'],
  'Tools for Thorium': ['Tools for', 'Thorium'],
  'Digital Assets Academy': ['Digital', 'Assets', 'Academy'],
  'Galaxy Ventures': ['Galaxy', 'Ventures'],
  'Galaxy Gravity': ['Galaxy', 'Gravity'],
  'Galaxy Asset Management': ['Galaxy', 'Asset', 'Management'],
  'Mesh': ['Mesh'],
  'Don Julio': ['Don Julio'],
  'Zacapa Rum': ['Zacapa', 'Rum'],
  'Stitzel-Weller Distillery': ['Stitzel-Weller', 'Distillery'],
  'Jeymy Ramos': ['Jeymy', 'Ramos'],
  'LAWT': ['LAWT'],
  'Audit System': ['Audit', 'System'],
  'Commerce AI Assistant': ['Commerce', 'AI Assistant'],
  'Glyphscape': ['Glyphscape'],
  'Facet': ['Facet'],
  'Fluid Canvas': ['Fluid', 'Canvas'],
  'Highlights': ['Highlights'],
  'Experience': ['Experience'],
  'Skills': ['Skills'],
  'Certifications': ['Certifications'],
  'Education': ['Education'],
  'What I check': ['What I', 'check'],
  'Workflow study': ['Workflow', 'study'],
  'The systems I run': ['The systems', 'I run'],
  'Who it’s for': ['Who it’s', 'for'],
  'How it works': ['How it', 'works'],
  'Proof': ['Proof'],
  'Book 15 minutes': ['Book 15', 'minutes'],
  'What it shows': ['What it', 'shows'],
  'The site, recorded': ['The site,', 'recorded'],
  'Problem': ['Problem'],
  'Constraints': ['Constraints'],
  'What I did': ['What I', 'did'],
  'Result': ['Result'],
  'The site': ['The site'],
  'What I built': ['What I', 'built'],
  'Start with the evidence. The first check is free.': ['Start with', 'the evidence.', 'The first', 'check is free.'],
  'From finding to fix': ['From finding', 'to fix'],
  'How it runs': ['How it', 'runs'],
  'What you get': ['What you', 'get'],
  'After the list': ['After the', 'list'],
  'An example': ['An', 'example'],
  'Terms': ['Terms'],
  'Education and certifications': ['Education and', 'certifications'],
  'Let’s look at the finding.': ['Let’s look', 'at the', 'finding.'],
}

/** A chapter counter as a Roman numeral. */
export function roman(n: number): string {
  return NUMERALS[n - 1] ?? String(n)
}

/** Known titles have explicit lines; other titles wrap at word boundaries without overfilling the last line. */
export function stagger(title: string, limit = 9): string[] {
  if (TITLE_LINES[title]) return [...TITLE_LINES[title]]
  const lines: string[] = []
  for (const word of title.split(' ')) {
    const last = lines[lines.length - 1]
    if (last !== undefined && `${last} ${word}`.length <= limit) lines[lines.length - 1] = `${last} ${word}`
    else lines.push(word)
  }
  return lines
}
