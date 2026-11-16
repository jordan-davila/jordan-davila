/** Experience in résumé order with verified dates. */
export const experience = [
  {
    role: 'Senior Full Stack Engineer',
    where: 'Thorium Digital',
    place: 'East Brunswick, NJ',
    when: 'Sep 2021 – present',
  },
  {
    role: 'Frontend Developer (freelance)',
    where: 'Fairlearn (Microsoft Research)',
    place: 'Remote',
    when: 'Jun – Jul 2021',
  },
  {
    role: 'Full Stack Developer (freelance)',
    where: 'East Cherry Creek Valley Water District',
    place: 'Remote',
    when: 'Jun 2019 – Jul 2021',
  },
  {
    role: 'Web support (freelance): WordPress, DigitalOcean, Cloudflare',
    where: 'Kineticorp',
    place: 'Remote',
    when: '2020 – 2021',
  },
  {
    role: 'Computer Science Tutor',
    where: 'Passaic County Community College',
    place: 'Paterson, NJ',
    when: '2017 – 2018',
  },
  {
    role: 'Full Stack Developer',
    where: 'Better Home Products',
    place: 'United States',
    when: 'Sep 2015 – Jan 2018',
  },
]

/** Career highlights from the content plan. */
export const highlights: string[] = [
  "Lead engineer on Diageo's brand sites since 2021, including the Guinness.com and Smirnoff.com rebuilds, and the PR reviewer on all of them.",
  "Took Zacapa Rum through Diageo's Technical Assessment, the first Thorium site to go through it.",
  "Built most of Galaxy Digital's newer sites: Asset Management, Ventures, Gravity and the Digital Assets Academy.",
  "Built Thorium's delivery tooling, started its developer standards, and interview its developer candidates.",
]

/** Six checks with the projects and pages that demonstrate them. */
export const checks = [
  {
    id: 'E1',
    area: 'Alcohol compliance',
    means:
      'Age gates, market-specific legal content, consent before tracking, sweepstakes rules, claims review',
    where: ['zacapa-rum', 'smirnoff', 'johnnie-walker'],
  },
  {
    id: 'E2',
    area: 'Patient and customer privacy',
    means: 'Health pages sent to ad platforms, session recorders, tracking before consent',
    where: ['site-audits', '/healthcare'],
  },
  {
    id: 'E3',
    area: 'Accessibility',
    means: 'WCAG 2.1 AA audits and fixes',
    where: ['smirnoff', 'facet', 'site-audits'],
  },
  {
    id: 'E4',
    area: 'AI search',
    means:
      'Whether AI assistants recommend you or a competitor, and the content and structured-data fixes',
    where: ['site-audits', 'alcohol-commerce-ai-assistant'],
  },
  {
    id: 'E5',
    area: 'Security',
    means: 'Dependency and SBOM scans, form sanitization, vulnerability reports',
    where: ['zacapa-rum'],
  },
  {
    id: 'E6',
    area: 'Performance and SEO',
    means: 'Lighthouse, LCP, sitemaps, metadata',
    where: ['zacapa-rum', 'guinness', 'stitzel-weller'],
  },
]

/** Daily AI practice from the content plan. */
export const aiPractice =
  'I build with AI every day. A planning model runs the main thread, and Claude and GPT models take the implementation, each matched to the task. My agents share a notes vault as long-term memory, follow skills I wrote for design research and code standards, and run side by side in a terminal setup built for it. At Thorium I brought the same approach into our delivery workflow.'

/** Skill groups from the content plan in display order. */
export const skills = [
  {
    group: 'Frontend',
    items: [
      'Next.js (App Router)',
      'React 19',
      'Astro',
      'Eleventy',
      'GSAP',
      'Lenis',
      'WebGL and Three.js',
    ],
  },
  {
    group: 'Commerce',
    items: ['Shopify Hydrogen', 'Stripe', 'MikMak', 'ReserveBar'],
  },
  {
    group: 'CMS',
    items: ['Contentful (certified)', 'Prismic', 'Umbraco'],
  },
  {
    group: 'Quality',
    items: ['Playwright', 'axe', 'Lighthouse', 'SonarCloud', 'Snyk and SBOM scans'],
  },
  {
    group: 'Platform',
    items: [
      'Turborepo',
      'pnpm',
      'Vercel',
      'Azure DevOps and Bitbucket pipelines',
      'AWS',
      'Neon and Drizzle',
    ],
  },
  {
    group: 'AI',
    items: ['Claude and GPT models', 'the AI SDK', 'agents and tool use', 'image models'],
  },
  {
    group: 'Languages',
    items: ['TypeScript', 'JavaScript', 'Swift', 'Python', 'PHP'],
  },
]

/** Certifications with their stated validity. */
export const certifications = [
  { name: 'Contentful Certified Professional', when: 'Sep 2025 – Sep 2027' },
  { name: 'Vercel certification', when: '2026' },
  { name: 'Contentful Certified Content Manager', when: 'May 2025 – May 2027' },
]

/** Education of record. */
export const education = [
  {
    school: 'Passaic County Community College',
    place: 'Paterson, NJ',
    when: '2015 – 2018',
    study: 'Associate degree, Web Development and Computer Science',
  },
]
