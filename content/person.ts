/** Identity, positioning and contact details. */
export const person = {
  name: 'Jordan Davila',
  title: 'Senior Web Engineer',
  location: 'Elizabeth, New Jersey',
  email: 'hi@jordandavila.com',
  github: 'https://github.com/Jordan-Davila',
  linkedin: 'https://linkedin.com/in/jordan-davila',
  resume: '/resume/jordan-davila-resume.pdf',
  site: 'https://jordandavila.com',
  booking: 'https://calendar.app.google/bFLTeYF3WSSZXEET8',
  standfirst:
    'I build websites for regulated brands, with the compliance underneath and the motion on top.',
  bio: [
    "I'm Jordan Davila, a senior web engineer in Elizabeth, New Jersey. Since 2021 I've been the lead engineer on Diageo's brand sites at Thorium Digital, from the Guinness and Smirnoff rebuilds to Zacapa, and since 2023 I've built Galaxy Digital's newer sites.",
    'I care about the parts a site has to pass: legal rules that change by market, accessibility, consent and privacy, security scans, and now whether AI assistants recommend you. And the part everybody sees: motion that feels inevitable.',
  ] as string[],
  summary:
    'I build websites for regulated brands, with compliance, accessibility, privacy and AI search handled underneath and motion on top.',
} as const

/** Social and document links in display order. */
export const links = [
  { label: 'GitHub', href: person.github, external: true },
  { label: 'LinkedIn', href: person.linkedin, external: true },
  { label: 'Résumé', href: person.resume, external: true },
] as const
