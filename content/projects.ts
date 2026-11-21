import mediaManifest from './media.json'
import type { Category, Chapter, Filter, Media, Project, ProjectEntry, Still, Tag } from './types'

/** Shared content types for project consumers. */
export type {
  Category,
  Chapter,
  ChapterId,
  Media,
  Project,
  ProjectEntry,
  ProjectLink,
  Still,
  Tag,
  Tier,
} from './types'

/** Chapter headings and copy in scroll order. */
export const chapters: Chapter[] = [
  {
    id: 'first-wood',
    kicker: 'FIRST WOOD',
    title: '2015 — 2021',
    years: '2015 – 2021',
    line: 'A college degree, freelance work for a water district, and two games on the App Store. Learning by shipping.',
  },
  {
    id: 'thorium',
    kicker: 'THORIUM DIGITAL',
    title: '2021 — 2024',
    years: '2021 – 2024',
    line: "Joined in 2021. Lead engineer on Diageo's global rebuilds.",
  },
  {
    id: 'galaxy',
    kicker: '2023 — 2026',
    title: 'GALAXY DIGITAL',
    years: '2023 – 2026',
    line: 'Four Galaxy sites, most of them built end to end, and Mesh.',
  },
  {
    id: 'diageo',
    kicker: 'DIAGEO · 2024 — 2026',
    title: 'NEARLY 40 / BRAND SITES.',
    years: '2024 – 2026',
    line: 'Since 2021. Lead engineer on most, reviewer on all.',
  },
  {
    id: 'own',
    kicker: 'MY OWN CLIENTS',
    title: '2024 — 2026',
    years: '2024 – 2026',
    line: 'Sole designer and developer.',
  },
  {
    id: 'open-source',
    kicker: 'PRODUCTS, AI AND OPEN SOURCE',
    title: '2025 — 2026',
    years: '2025 – 2026',
    line: "Things I build to find out what's possible.",
  },
]

const manifest = mediaManifest as Record<
  string,
  (
    | { kind: 'clip'; w: number; h: number }
    | { kind: 'stills'; items: { n: string; w: number; h: number }[] }
    | { kind: 'none' }
  ) & { gallery?: { n: string; w: number; h: number; alt: string }[] }
>

function media(slug: string): Media {
  const entry = manifest[slug]
  if (!entry || entry.kind === 'none') return { kind: 'none' }
  const base = `/media/${slug}`
  if (entry.kind === 'clip') {
    return {
      kind: 'clip',
      w: entry.w,
      h: entry.h,
      clip: `${base}/clip.mp4`,
      poster: `${base}/poster.webp`,
    }
  }
  return {
    kind: 'stills',
    items: entry.items.map((item) => ({
      w: item.w,
      h: item.h,
      src: `${base}/${item.n}-1600.webp`,
      small: `${base}/${item.n}-800.webp`,
    })),
  }
}

function gallery(slug: string): Still[] {
  return (manifest[slug]?.gallery ?? []).map((item) => ({
    w: item.w,
    h: item.h,
    src: `/media/${slug}/${item.n}-1600.webp`,
    small: `/media/${slug}/${item.n}-800.webp`,
    alt: item.alt,
  }))
}

const drafts: Omit<Project, 'media' | 'gallery'>[] = [
  {
    slug: 'terribooks',
    index: 1,
    name: 'Terribooks',
    years: '2019 – 2022',
    start: 2019,
    end: 2022,
    role: 'Personal project',
    client: null,
    label: 'Territory management · Laravel, Vue, Leaflet',
    what: 'A free, open-source territory management system with Leaflet maps, built in Laravel and Vue.',
    record: [
      'It helps congregations keep a well-organized territory system. I wrote the first version in 2019, then rebuilt it on Laravel, Inertia and Vue in 2021.',
    ],
    built: [
      'Interactive territory maps in Leaflet, with boundaries you can draw and edit.',
      'Assignments, permissions and printable territory pages.',
      'A dark theme, added in the rebuild.',
    ],
    stack: ['Laravel', 'Inertia.js', 'Vue', 'Tailwind CSS', 'Leaflet'],
    links: [
      { label: 'terribooks.com', href: 'https://terribooks.com/' },
      { label: 'GitHub', href: 'https://github.com/Jordan-Davila/terribooks' },
    ],
    category: 'early',
    chapter: 'first-wood',
    tags: [],
    tier: 'entry',
  },
  {
    slug: 'unity-games',
    index: 2,
    name: 'Blocky Skies and Even Monkeys Count',
    years: '2018 – 2019',
    start: 2018,
    end: 2019,
    role: 'Personal projects',
    client: null,
    label: 'Two Unity games · iOS and Android',
    what: 'Two Unity games on iOS and Android: an endless arcade game and a number puzzle.',
    record: [
      'Blocky Skies (2018) is an endless arcade game: dodge barriers, collect coins, unlock themes and maps. Even Monkeys Count (2019) is a minimalist puzzle where you connect a sequence of numbers to make a bigger one.',
    ],
    built: [
      'Player movement and object spawning for Blocky Skies.',
      'Touch controls, themes, a tutorial and cloud saves for Even Monkeys Count.',
      'Both games published on the App Store and Google Play.',
    ],
    stack: ['Unity', 'C#'],
    links: [
      {
        label: 'Blocky Skies · App Store',
        href: 'https://itunes.apple.com/us/app/blocky-skies/id1287630601',
      },
      {
        label: 'Blocky Skies · Play Store',
        href: 'https://play.google.com/store/apps/details?id=com.nyanku.blockyskies',
      },
      {
        label: 'Even Monkeys Count · App Store',
        href: 'https://itunes.apple.com/us/app/even-monkeys-count/id1450755670',
      },
      {
        label: 'Even Monkeys Count · Play Store',
        href: 'https://play.google.com/store/apps/details?id=com.nyanku.evenmonkeyscount',
      },
    ],
    category: 'early',
    chapter: 'first-wood',
    tags: [],
    tier: 'entry',
  },
  {
    slug: 'guinness',
    index: 3,
    name: 'Guinness.com',
    years: '2022 – 2024',
    start: 2022,
    end: 2024,
    role: 'Lead engineer and PR reviewer',
    client: 'Diageo',
    label: "Global rebuild on Diageo's CMS",
    what: "Led the rebuild of Guinness's global site on Diageo's CMS: story pages, a video hero, a new component system and on-demand revalidation.",
    record: [],
    built: [],
    story: {
      site: "Guinness's global website and its US version, rebuilt on Diageo's global CMS in 2022.",
      built:
        "Led the rebuild and reviewed its pull requests: story pages, a video hero, a new component and typography system, on-demand revalidation so editors' changes go live without a rebuild, and an SEO and accessibility update.",
      highlights: [
        'The video hero',
        'A story page',
        'The component system',
        'Publishing without a rebuild',
      ],
    },
    stack: ['Next.js', 'React', 'TypeScript'],
    links: [{ label: 'guinness.com', href: 'https://www.guinness.com/en' }],
    category: 'diageo',
    chapter: 'thorium',
    tags: ['cms', 'performance', 'accessibility'],
    tier: 'story',
  },
  {
    slug: 'smirnoff',
    index: 4,
    name: 'Smirnoff.com',
    years: '2022 – 2026',
    start: 2022,
    end: 2026,
    role: 'Lead engineer and PR reviewer',
    client: 'Diageo',
    label: 'Rebuild, accessibility, campaigns, shop',
    what: 'Led the Smirnoff.com rebuild and its accessibility overhaul, then four years of campaigns, a platform move and the Shopify merch shop.',
    record: [],
    built: [],
    study: {
      problem:
        "Rebuild one of the world's biggest vodka brands on Diageo's new global CMS, then keep it current through four years of campaigns, a platform move and a new store.",
      constraints:
        "Diageo's accessibility review, consent rules, market-specific content, campaign deadlines, and a move from Diageo's global CMS to DDP2 on Bedrock.",
      did: [
        '2022: led the rebuild. I built a cache layer for faster builds, the 404 and redirect logic, keyboard navigation and an accessibility overhaul, and a high-contrast mode for the quiz.',
        '2023 – 2024: led the campaign work: a Web3 music mint for the Super Bowl, an Australian cash-back promotion, a cocktail generator, and moving consent management (OneTrust) to its own integration.',
        '2026, on DDP2: built The Fan Edit, with its registration and verification flow, a bonus-entry endpoint and a Contentful type and dictionary pipeline. Also built the Smirnoff merch shop on Shopify, with Next.js and Hydrogen storefronts.',
      ],
      result:
        'The accessibility review after the rebuild recorded a significant score improvement. The merch shop launched in October 2026.',
    },
    stack: ['Next.js', 'TypeScript', 'Contentful', 'Shopify Hydrogen', 'OneTrust'],
    links: [
      { label: 'smirnoff.com', href: 'https://www.smirnoff.com' },
      { label: 'Merch shop', href: 'https://shop.smirnoff.com/' },
    ],
    category: 'diageo',
    chapter: 'thorium',
    tags: ['accessibility', 'commerce', 'compliance', 'performance'],
    tier: 'case',
  },
  {
    slug: 'rare-and-exceptional',
    index: 5,
    name: 'Diageo Rare & Exceptional',
    years: '2022 – 2025',
    start: 2022,
    end: 2025,
    role: 'Lead engineer',
    client: 'Diageo',
    label: "Move to Diageo's DDP platform",
    what: "Led the move of Diageo's rare-spirits site to its DDP platform, with Thorium's shared package, the CRM feed and the lookbook.",
    record: [
      "I worked on the site for three years, first on Diageo's global CMS and then through its move to DDP.",
    ],
    built: [
      "Thorium's shared npm package on top of Diageo's DDP starter kit: commit hooks, TypeScript config and tooling.",
      'The contact-form data feed into MuleSoft and Salesforce CRM, with form-validation middleware and a mail service.',
      'Product search filters, and a product schema that carries prices in markets with e-commerce.',
      'The lookbook, with pages prefetched for faster rendering.',
    ],
    stack: ['Next.js', 'TypeScript', 'MuleSoft', 'Salesforce'],
    links: [
      {
        label: 'diageorareandexceptional.com',
        href: 'https://www.diageorareandexceptional.com/us',
      },
    ],
    category: 'diageo',
    chapter: 'thorium',
    tags: ['commerce'],
    tier: 'entry',
  },
  {
    slug: 'ketel-one',
    index: 6,
    name: 'Ketel One',
    years: '2022 – 2025',
    start: 2022,
    end: 2025,
    role: 'Lead engineer',
    client: 'Diageo',
    label: 'Redesign from the first commit',
    what: 'Led the Ketel One redesign from the first commit: recipes, buy-now flows and the sitemap generator.',
    record: [
      "I set up the repository on Diageo's DDP platform in November 2022 and led the site through 2025.",
    ],
    built: [
      "The base repository, with Thorium's shared package and configs.",
      'Recipe pages, product components and their CMS mappers.',
      'Buy-now actions for product pages and carousels, wired to MikMak.',
      'A sitemap generator, reCAPTCHA forms and accessibility fixes.',
    ],
    stack: ['Next.js', 'React', 'TypeScript', 'MikMak'],
    links: [{ label: 'ketelone.com', href: 'https://www.ketelone.com' }],
    category: 'diageo',
    chapter: 'thorium',
    tags: ['commerce', 'accessibility'],
    tier: 'entry',
  },
  {
    slug: 'johnnie-walker',
    index: 7,
    name: 'Johnnie Walker Walk Beyond',
    years: '2023',
    start: 2023,
    end: 2023,
    role: 'Lead engineer',
    client: 'Diageo',
    label: 'Competition site and starter kit',
    what: 'Built the Walk Beyond competition site and the reusable competition starter kit behind it: entry forms, age checks and campaign email.',
    record: [],
    built: [
      "A competition starter kit on Diageo's DDP stack.",
      'Entry forms with validation and age checks.',
      'Campaign email.',
      'Deployment setup for staging and production.',
    ],
    stack: ['Next.js', 'React', 'TypeScript'],
    links: [],
    category: 'diageo',
    chapter: 'thorium',
    tags: ['compliance'],
    tier: 'entry',
  },
  {
    slug: 'the-bar-spain',
    index: 8,
    name: 'The Bar Spain',
    years: '2023 – 2024',
    start: 2023,
    end: 2024,
    role: 'Lead engineer',
    client: 'Diageo',
    label: 'Filters, event discovery, Shopify events',
    what: 'Set the architecture, then led the product and recipe filters, Mapbox event discovery and Shopify events. The site has since been retired.',
    record: [
      "Diageo's The Bar site for Spain, built on Next.js and Contentful between late 2023 and mid 2024.",
    ],
    built: [
      'The project architecture, with Contentful dictionary and config models and i18n middleware.',
      'Product and recipe filters driven by the CMS, with combined AND and OR operators and load-more.',
      'Event discovery on Mapbox, and Shopify integration for events.',
      'MuleSoft forms, and SonarCloud scanning in the pipeline.',
    ],
    stack: ['Next.js', 'Contentful', 'Mapbox', 'Shopify', 'MuleSoft'],
    links: [],
    category: 'diageo',
    chapter: 'thorium',
    tags: ['commerce'],
    tier: 'entry',
  },
  {
    slug: 'thorium-tools',
    index: 9,
    name: 'Tools for Thorium',
    years: '2024 – 2026',
    start: 2024,
    end: 2026,
    role: 'Built them',
    client: 'Thorium Digital',
    label: 'QA, dashboards, docs, CMS sync, AI agents',
    what: "Built the agency's delivery tooling: automated visual and accessibility QA, client reporting dashboards, a documentation platform, CMS sync tools, and AI agents that run routine checks.",
    record: ["Alongside the tools, I started the agency's developer standards in 2025."],
    built: [
      'Automated QA: visual regression against baselines, with accessibility and performance checks.',
      'Client reporting dashboards for deployments, accessibility, performance and security.',
      'A documentation platform with an editor and revision history.',
      'Sync tools that move CMS content between environments.',
      'AI agents that run routine delivery checks.',
    ],
    stack: ['Next.js', 'Playwright', 'axe', 'Lighthouse', 'Contentful'],
    links: [],
    category: 'thorium',
    chapter: 'thorium',
    tags: ['accessibility', 'performance', 'ai'],
    tier: 'entry',
    systems: true,
  },
  {
    slug: 'digital-assets-academy',
    index: 10,
    name: 'Digital Assets Academy',
    years: '2023',
    start: 2023,
    end: 2023,
    role: 'Built it',
    client: 'Galaxy Digital',
    label: 'A course for investors',
    what: "Built Galaxy's Digital Assets Academy, a course for investors: video lessons, quizzes with progress and a glossary.",
    record: [],
    built: [
      'Lessons with video through the Wistia API.',
      'Quizzes with a progress bar and results.',
      'Glossary and guest-speaker collections.',
      'Contentful GraphQL code generation, and analytics tracking.',
    ],
    stack: ['Next.js', 'Contentful', 'GraphQL', 'Wistia'],
    links: [
      {
        label: 'galaxy.com/digital-assets-academy',
        href: 'https://www.galaxy.com/digital-assets-academy/',
      },
    ],
    category: 'galaxy',
    chapter: 'galaxy',
    tags: ['cms'],
    tier: 'entry',
  },
  {
    slug: 'galaxy-ventures',
    index: 11,
    name: 'Galaxy Ventures',
    years: '2024 – 2025',
    start: 2024,
    end: 2025,
    role: 'Built it',
    client: 'Galaxy Digital',
    label: 'Eleventy and multi-space Contentful',
    what: "Built Galaxy Ventures' site on Eleventy and multi-space Contentful, with portfolio filters and video testimonials.",
    record: [],
    built: [
      'The architecture: Eleventy with content from more than one Contentful space, and build caching.',
      'Portfolio filters, a platform page and video testimonials.',
      'HubSpot contact forms, the sitemap and SEO metadata.',
      'Page transitions in Barba.js and motion in GSAP.',
    ],
    stack: ['Eleventy', 'Contentful', 'GSAP', 'Barba.js', 'HubSpot'],
    links: [],
    category: 'galaxy',
    chapter: 'galaxy',
    tags: ['cms'],
    tier: 'entry',
  },
  {
    slug: 'galaxy-gravity',
    index: 12,
    name: 'Galaxy Gravity',
    years: '2025',
    start: 2025,
    end: 2025,
    role: 'Lead engineer',
    client: 'Galaxy Digital',
    label: 'The string animation',
    what: 'Researched and built the string animation at the centre of Galaxy Gravity, then the event site around it.',
    record: [],
    built: [],
    story: {
      site: 'An event site that had to feel like its name.',
      built:
        'Researched and built the signature string animation, then a touch version for phones, the RSVP overlay animation and real-viewport sizing. Phase two added page transitions plus agenda, attendee, location and FAQ pages.',
      highlights: [
        'The string on desktop',
        'The string on touch',
        'The RSVP overlay',
        'A phase-two page transition',
      ],
    },
    stack: ['Eleventy', 'Contentful', 'Three.js', 'GSAP', 'Lenis'],
    links: [],
    category: 'galaxy',
    chapter: 'galaxy',
    tags: ['motion'],
    tier: 'story',
  },
  {
    slug: 'galaxy-asset-management',
    index: 13,
    name: 'Galaxy Asset Management',
    years: '2025 – 2026',
    start: 2025,
    end: 2026,
    role: 'Lead engineer',
    client: 'Galaxy Digital',
    label: 'Modular CMS, research, charts',
    what: "Built Galaxy Asset Management's site as a modular Contentful system, with research filters, animated charts and multi-site publishing.",
    record: [],
    built: [],
    study: {
      problem:
        "Galaxy's asset-management business needed one site for funds, research and insights that its team could publish to without engineers, and that could feed more than one site.",
      constraints:
        'Financial disclaimers on every surface, research that lives in a separate portal, content in Contentful, and accessibility.',
      did: [
        'Designed a modular Contentful system with generated TypeScript types.',
        'Built research and insight listings filtered by topic and type, with authors pulled from the research portal.',
        'Added animated charts and tables, disclaimers built into the components, navigation accessibility fixes, and multi-site publishing for the client research portal.',
      ],
      result: 'One content system now publishes both the site and the client research portal.',
    },
    stack: ['Eleventy', 'Contentful', 'TypeScript', 'GSAP'],
    links: [{ label: 'am.galaxy.com', href: 'https://am.galaxy.com/' }],
    category: 'galaxy',
    chapter: 'galaxy',
    tags: ['cms', 'accessibility', 'motion'],
    tier: 'case',
  },
  {
    slug: 'mesh',
    index: 14,
    name: 'Mesh',
    years: '2025 – 2026',
    start: 2025,
    end: 2026,
    role: 'Lead engineer',
    client: 'Mesh',
    label: 'Astro site, then a Next.js rebuild',
    what: "Built Mesh's marketing site in Astro in 2025, then a Next.js, Contentful and GSAP rebuild in 2026.",
    record: [],
    built: [
      'The Astro architecture and site components in 2025: responsive layouts, scroll effects and animated sections.',
      'Webflow page layouts, mobile styling and animation, and the production deployment in April 2025.',
      'The 2026 rebuild in Next.js, with Contentful-backed section variants, design tokens, blog pages and demo forms.',
      'Performance audits in CI for the rebuild.',
    ],
    stack: ['Astro', 'Webflow', 'Next.js', 'Contentful', 'GSAP', 'Lenis'],
    links: [{ label: 'meshpay.com', href: 'https://www.meshpay.com/' }],
    category: 'galaxy',
    chapter: 'galaxy',
    tags: ['motion', 'cms'],
    tier: 'entry',
  },
  {
    slug: 'donjulio',
    index: 15,
    name: 'Don Julio',
    years: '2024 – 2026',
    start: 2024,
    end: 2026,
    role: 'Lead engineer and PR reviewer',
    client: 'Diageo',
    label: 'Our Tequila Journey and Peggy Gou',
    what: 'Led the Our Tequila Journey pages with scroll-driven motion, and the Peggy Gou collaboration page.',
    record: [],
    built: [],
    story: {
      site: "Don Julio's site on Diageo's DDP2 platform.",
      built:
        'Led the Our Tequila Journey pages, with their components, scroll-driven animation in Lenis and a new footer. Built the commerce pieces: buy near you, find your tequila, and MikMak buy buttons. Then built the Peggy Gou collaboration page in five weeks: gallery, recipes, product breakdown, buy near you, and an accessibility pass.',
      highlights: ['The Our Tequila Journey scroll', 'The Peggy Gou page', 'Find your tequila'],
    },
    stack: ['Next.js', 'TypeScript', 'GSAP', 'Lenis', 'MikMak'],
    links: [
      { label: 'Our Tequila Journey', href: 'https://www.donjulio.com/our-tequila-journey' },
      {
        label: 'Don Julio 1942 × Peggy Gou',
        href: 'https://www.donjulio.com/don-julio-1942-peggy-gou-tequila-collab',
      },
    ],
    category: 'diageo',
    chapter: 'diageo',
    tags: ['motion', 'commerce'],
    tier: 'story',
  },
  {
    slug: 'zacapa-rum',
    index: 16,
    name: 'Zacapa Rum',
    years: '2025 – 2026',
    start: 2025,
    end: 2026,
    role: 'Lead engineer and PR reviewer',
    client: 'Diageo',
    label: 'DDP2 and the Technical Assessment',
    what: "Led Zacapa's move to Diageo's DDP2 platform and took it through Diageo's Technical Assessment, the first Thorium site to go through it.",
    record: [],
    built: [],
    study: {
      problem:
        "Move a global rum brand onto Diageo's DDP2 platform and pass Diageo's Technical Assessment before launch.",
      constraints:
        "Diageo's Bedrock platform, legal content and age rules that change by market, MuleSoft forms, a GA4 measurement plan, Lighthouse scans, and security and SBOM scans in the pipeline.",
      did: [
        'Led the build and reviewed every pull request.',
        'Built geolocation legal middleware, locale redirection, a Contentful type generator, product and recipe pages, dynamic MuleSoft forms with server-side validation, and the performance passes.',
        'Fixed the security finding the assessment flagged.',
      ],
      result: "It passed Diageo's Technical Assessment, the first Thorium site to go through it.",
    },
    stack: ['Next.js', 'TypeScript', 'Contentful', 'MuleSoft', 'Lighthouse'],
    links: [{ label: 'zacaparum.com', href: 'https://www.zacaparum.com' }],
    category: 'diageo',
    chapter: 'diageo',
    tags: ['compliance', 'performance', 'security', 'accessibility'],
    tier: 'case',
  },
  {
    slug: 'stitzel-weller',
    index: 17,
    name: 'Stitzel-Weller Distillery',
    years: '2025 – 2026',
    start: 2025,
    end: 2026,
    role: 'Lead engineer',
    client: 'Diageo',
    label: 'The DDP2 build',
    what: 'Led the DDP2 build of the Stitzel-Weller Distillery site: navigation, accessibility, performance and analytics QA.',
    record: [],
    built: [
      "The architecture on Diageo's Bedrock platform.",
      'Navigation and the mobile menu, and the AnyRoad integration.',
      'Accessibility fixes, and LCP and image-weight work.',
      'GA4 measurement fixes from QA, and form sanitization.',
    ],
    stack: ['Next.js', 'TypeScript', 'Contentful', 'AnyRoad'],
    links: [
      {
        label: 'stitzelwellerdistillery.com',
        href: 'https://www.stitzelwellerdistillery.com/',
      },
    ],
    category: 'diageo',
    chapter: 'diageo',
    tags: ['accessibility', 'performance'],
    tier: 'entry',
  },
  {
    slug: 'jeymyramos',
    index: 18,
    name: 'Jeymy Ramos',
    years: '2024 – 2026',
    start: 2024,
    end: 2026,
    role: 'Designer and developer',
    client: 'Jeymy Ramos',
    label: 'Portfolio and audition site',
    what: 'Designed and built the portfolio and audition site for dancer Jeymy Ramos.',
    record: [],
    built: [
      'The design and the build, in Eleventy with Contentful.',
      'A modular page system with page transitions and GSAP motion.',
      'Self-hosted fonts, and updates since 2024.',
    ],
    stack: ['Eleventy', 'Contentful', 'GSAP'],
    links: [{ label: 'jeymyramos.com', href: 'https://www.jeymyramos.com' }],
    category: 'own',
    chapter: 'own',
    tags: ['motion', 'design'],
    tier: 'entry',
  },
  {
    slug: 'lawt',
    index: 19,
    name: 'LAWT',
    years: '2025 – 2026',
    start: 2025,
    end: 2026,
    role: 'Sole designer and developer',
    client: 'LAWT',
    label: 'Events, registration, payments · EN/ES',
    what: 'Designed and built a bilingual platform for a dance workshop tour across Latin America: events, auditions, class registration and payments.',
    record: [],
    built: [],
    study: {
      problem:
        'A dance workshop tour across Latin America needed one bilingual place for events, auditions, class registration and payment.',
      did: [
        'Designed the brand and the site, in English and Spanish.',
        'Built it in Astro with Prismic, Neon and Stripe: event pages, audition and class registration, payments, email notifications and an admin dashboard.',
      ],
      result: 'Registration opened with a presale in March 2026.',
    },
    stack: ['Astro', 'Prismic', 'Neon', 'Stripe'],
    links: [{ label: 'lawt.art', href: 'https://lawt.art/en' }],
    category: 'own',
    chapter: 'own',
    tags: ['commerce', 'design'],
    tier: 'case',
  },
  {
    slug: 'site-audits',
    index: 20,
    name: 'Audit System',
    years: '2025 – 2026',
    start: 2025,
    end: 2026,
    role: 'Own work',
    client: null,
    label: 'Automated site audits',
    what: "A system that audits a business's websites on its own: it crawls them, scores compliance, privacy, accessibility and AI search, keeps the evidence and writes the fix list.",
    record: ['In use at an agency.'],
    built: [],
    study: {
      problem: "Businesses can't see what their sites leak, block or miss until someone complains.",
      sections: [
        {
          label: 'Method',
          text: 'It crawls each site, scores performance, accessibility, SEO, compliance and AI discoverability, captures the evidence (screenshots and network requests) and generates the report and the fix list.',
        },
        {
          label: 'Spirits brands',
          text: 'Age gates, consent before tracking, legal pages, and whether AI assistants recommend the brand or its competitors.',
        },
        {
          label: 'Medical groups',
          text: "Health pages sent to ad platforms, session recorders on sensitive pages, tracking before consent, and booking forms screen readers can't use (WCAG 2.1 AA).",
        },
      ],
      did: [
        "Built the tooling myself: a crawler and scorer for brand sites, and a scanner for medical groups' public pages that records what each page sends to ad platforms.",
      ],
      result: '',
    },
    stack: ['TypeScript', 'Node.js', 'Lighthouse', 'axe'],
    links: [
      { label: 'Audits', href: '/audits' },
      { label: 'Website fixes for medical groups', href: '/healthcare' },
    ],
    category: 'products',
    chapter: 'open-source',
    tags: ['compliance', 'accessibility', 'ai', 'security', 'performance'],
    tier: 'case',
    systems: true,
  },
  {
    slug: 'alcohol-commerce-ai-assistant',
    index: 21,
    name: 'Commerce AI Assistant',
    years: '2026',
    start: 2026,
    end: 2026,
    role: 'Demo',
    client: null,
    label: "Demo · answers from the brand's catalog",
    what: "A demo shopping assistant for spirits brands that answers from the brand's own product and recipe content.",
    record: ['It is a demo, not a production feature.'],
    built: [
      'A chat assistant with tools that read products and recipes from Contentful.',
      'Design tokens and typography exported from Supernova.',
    ],
    stack: ['Next.js', 'TypeScript', 'Contentful'],
    links: [],
    category: 'products',
    chapter: 'open-source',
    tags: ['ai', 'commerce'],
    tier: 'entry',
  },
  {
    slug: 'glyphscape',
    index: 22,
    name: 'Glyphscape',
    years: '2026',
    start: 2026,
    end: 2026,
    role: 'Product',
    client: null,
    label: 'Native macOS wallpapers · Metal',
    what: 'A native macOS animated-wallpaper app with a Metal renderer.',
    record: [
      'It has a studio for composing wallpapers, a website with release notes, and license activation.',
    ],
    built: [
      'The wallpaper renderer in Metal.',
      'The studio interface in SwiftUI.',
      'The website, release notes and license activation.',
    ],
    stack: ['Swift', 'SwiftUI', 'Metal'],
    links: [],
    category: 'products',
    chapter: 'open-source',
    tags: ['motion'],
    tier: 'entry',
  },
  {
    slug: 'facet',
    index: 23,
    name: 'Facet',
    years: '2026',
    start: 2026,
    end: 2026,
    role: 'Chrome extension',
    client: null,
    label: 'Accessibility and SEO inspector',
    what: "A Chrome extension that audits a page's accessibility, SEO and structured data from one side panel.",
    record: [],
    built: [
      'Headings, WAI-ARIA landmarks and colour contrast.',
      'Meta tags, canonical URLs, alt text and links.',
      'JSON-LD structured data and hreflang reachability.',
      'A Manifest V3 side panel with an overview score.',
    ],
    stack: ['React', 'TypeScript', 'Vite', 'Manifest V3'],
    links: [],
    category: 'products',
    chapter: 'open-source',
    tags: ['accessibility', 'compliance'],
    tier: 'entry',
  },
  {
    slug: 'fluid-canvas',
    index: 24,
    name: 'Fluid Canvas',
    years: '2025 – 2026',
    start: 2025,
    end: 2026,
    role: 'Author',
    client: null,
    label: 'Figma-scaled Tailwind design system',
    what: 'A Tailwind design system that scales your Figma frame to any screen.',
    record: [
      'It started as Tailwind Fluid in 2025, a plugin for Figma-accurate fluid sizing with CSS clamp(), and was rebuilt as Fluid Canvas in 2026 for Tailwind v3 and v4.',
      "This site's type is sized with it.",
    ],
    built: [
      'Poster scaling from the Figma frame, with rem floors and a user text-size multiplier.',
      'A Tailwind v3 plugin and a v4 CSS-first build from one source.',
      'Tailwind Fluid, the 2025 plugin it grew from.',
    ],
    stack: ['Tailwind CSS', 'TypeScript', 'tsup'],
    links: [
      {
        label: 'Fluid Canvas · npm',
        href: 'https://www.npmjs.com/package/@jordandavila/fluid-canvas',
      },
      {
        label: 'Tailwind Fluid · npm',
        href: 'https://www.npmjs.com/package/@jordandavila/tailwind-fluid',
      },
      { label: 'GitHub', href: 'https://github.com/jordan-davila/fluid-canvas' },
    ],
    category: 'products',
    chapter: 'open-source',
    tags: ['design'],
    tier: 'entry',
  },
]

/** The 24 numbered projects in scroll order. */
export const projects: Project[] = drafts.map((draft) => ({
  ...draft,
  media: media(draft.slug),
  gallery: gallery(draft.slug),
}))

/** Finds a project by slug. */
export function getProject(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug)
}

/** The next project in scroll order, wrapping to the first. */
export function nextProject(slug: string): Project {
  const index = projects.findIndex((project) => project.slug === slug)
  return projects[(index + 1) % projects.length]
}

/** Formats a project number for display. */
export { pad } from '@/lib/format'

/** Whether a project sits under the AI & systems chip: tagged AI, or flagged as a system. */
export function isSystem(project: Pick<Project, 'tags' | 'systems'>): boolean {
  return project.tags.includes('ai') || project.systems === true
}

/** Client filters for the work index in display order. */
export const clientFilters: Filter<'all' | 'systems' | Exclude<Category, 'thorium'>>[] = [
  { id: 'all', label: 'All' },
  { id: 'systems', label: 'AI & systems' },
  { id: 'diageo', label: 'Diageo' },
  { id: 'galaxy', label: 'Galaxy & Mesh' },
  { id: 'own', label: 'Own clients' },
  { id: 'products', label: 'Products & open source' },
  { id: 'early', label: 'Early work' },
]

/** Tag filters for the work index in display order. */
export const tagFilters: Filter<Tag>[] = [
  { id: 'compliance', label: 'Compliance' },
  { id: 'accessibility', label: 'Accessibility' },
  { id: 'ai', label: 'AI' },
  { id: 'motion', label: 'Motion' },
  { id: 'commerce', label: 'Commerce' },
  { id: 'performance', label: 'Performance' },
  { id: 'cms', label: 'CMS' },
]

/** Display labels for every project tag. */
export const tagLabels: Record<Tag, string> = {
  compliance: 'Compliance',
  accessibility: 'Accessibility',
  ai: 'AI',
  motion: 'Motion',
  commerce: 'Commerce',
  performance: 'Performance',
  cms: 'CMS',
  security: 'Security',
  design: 'Design',
}

/** Copy shared by Diageo project pages. */
export const diageoNote = "One of nearly 40 Diageo brand sites I've worked on since 2021."

/** Selects the fields needed by client-side project lists. */
export function entryOf(project: Project): ProjectEntry {
  const {
    slug,
    index,
    name,
    years,
    role,
    label,
    what,
    stack,
    category,
    chapter,
    tags,
    tier,
    media,
  } = project
  return {
    slug,
    index,
    name,
    years,
    role,
    label,
    what,
    stack,
    category,
    chapter,
    tags,
    tier,
    media,
  }
}
