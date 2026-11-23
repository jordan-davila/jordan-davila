/** Identity, positioning and contact details. */
export const person = {
  name: 'Jordan Davila',
  title: 'AI Engineer',
  location: 'Elizabeth, New Jersey',
  email: 'hi@jordandavila.com',
  github: 'https://github.com/Jordan-Davila',
  linkedin: 'https://linkedin.com/in/jordan-davila',
  resume: '/resume/jordan-davila-resume.pdf',
  site: 'https://jordandavila.com',
  booking: 'https://calendar.app.google/bFLTeYF3WSSZXEET8',
  standfirst:
    'I study how a business works, then build the AI systems that take the routine off its people.',
  bio: [
    "I'm Jordan Davila, an AI engineer in Elizabeth, New Jersey. I watch how the work in a business actually gets done, then build the systems that do the repeatable parts of it: agents, shared memory and the tools between them.",
    "I come to it from the web. Since 2021 I've been the lead engineer on Diageo's brand sites at Thorium Digital, from the Guinness and Smirnoff rebuilds to Zacapa, and since 2023 I've built most of Galaxy Digital's newer sites. That work taught me the parts a system has to pass: legal rules that change by market, accessibility, consent and privacy, and security scans.",
  ] as string[],
  summary:
    "AI engineer. I study how a business works and build the systems that take the routine off its people. Lead engineer on Diageo's brand sites since 2021.",
} as const

/** Social and document links in display order. */
export const links = [
  { label: 'GitHub', href: person.github, external: true },
  { label: 'LinkedIn', href: person.linkedin, external: true },
  { label: 'Résumé', href: person.resume, external: true },
] as const
