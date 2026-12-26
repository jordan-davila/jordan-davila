import type { PageKey } from './meta'

/** The two offers in the words of their pages: scripts/check-seo.mjs fails when a line is no longer on the page. */
export const OFFERS: { page: PageKey; name: string; lead: string; includes: string[] }[] = [
  {
    page: 'sites',
    name: 'Sites',
    lead: 'Sites built for AI search, accessibility and the legal details.',
    includes: [
      'The check: I check the site you have now and rank what to fix or rebuild.',
      'The design first: You approve the design and the page list before I build anything.',
      'The build: Built and tested on phones, with search, accessibility and privacy checked before launch.',
      'Launch and a rescan: After launch I check the site again, and you get a dated record of what was checked, found and fixed.',
      'Accessibility, consent and the details your trade has to show are built in and checked before launch.',
      'The first check is free.',
    ],
  },
  {
    page: 'ai-agents',
    name: 'AI agents',
    lead: 'AI agents for the work your business repeats.',
    includes: [
      'New email: Your inbox, turned into job requests and drafts.',
      'Missed calls: Missed callers hear back while you’re still on the job.',
      'Quotes: Drafted from your visit notes and price list, ready by morning.',
      'Invoices: Work done but not quoted, and parts not on the invoice, flagged before it goes out.',
      'The morning briefing: Today’s jobs, what came in overnight and who still owes you.',
      'Nothing moves money without your yes, and no customer gets words you haven’t approved.',
    ],
  },
]
