/** Identity, positioning and contact details. */
export const person = {
  name: 'Jordan Davila',
  title: 'Agentic Engineer',
  location: 'Elizabeth, New Jersey',
  email: 'hi@jordandavila.com',
  github: 'https://github.com/Jordan-Davila',
  linkedin: 'https://linkedin.com/in/jordan-davila',
  resume: '/resume/jordan-davila-resume.pdf',
  site: 'https://jordandavila.com',
  booking: 'https://calendar.app.google/bFLTeYF3WSSZXEET8',
  standfirst:
    'I build sites made to be found and trusted, and AI agents that take the routine off your hands.',
  bio: [
    "I'm Jordan Davila, an agentic engineer in Elizabeth, New Jersey. I build sites with search, AI answers, accessibility, privacy and the legal details in mind, and AI agents that handle the follow-ups, paperwork and messages that pile up.",
    "Sites are the other half of my work. Since 2021 I've been the lead engineer on Diageo's brand sites at Thorium Digital, from the Guinness and Smirnoff rebuilds to Zacapa, and since 2023 I've built most of Galaxy Digital's newer sites. That work taught me what a site has to pass: legal rules that change by market, accessibility, consent and privacy, and security scans.",
  ] as string[],
  summary:
    'I build websites made to be found and trusted, and AI agents for the work your business repeats. Agentic engineer in Elizabeth, New Jersey.',
} as const

/** Social and document links in display order. */
export const links = [
  { label: 'GitHub', href: person.github, external: true },
  { label: 'LinkedIn', href: person.linkedin, external: true },
  { label: 'Résumé', href: person.resume, external: true },
] as const
