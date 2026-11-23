import type { Metadata } from 'next'
import Link from 'next/link'
import { InkPlate } from '@/components/Plate'
import { Chapter, Facts, Rise } from '@/components/body-a/Chapter'
import { ChapterIndex } from '@/components/body-a/ChapterIndex'
import { Entrances } from '@/components/body-a/Entrances'
import { Hero } from '@/components/body-a/Hero'
import { PAGE_CROPS, cropFocusY } from '@/components/body-a/crops'
import { PAINTED } from '@/components/page/paintings'
import { ArrowLink } from '@/components/ui/ArrowLink'
import { BookButton } from '@/components/ui/BookButton'
import { Dot } from '@/components/ui/Dot'
import { person } from '@/content/person'
import { getProject } from '@/content/projects'

/** Websites metadata. */
export const metadata: Metadata = {
  alternates: { canonical: '/websites' },
  title: 'Websites for small businesses',
  description: 'I design and build websites that search engines and AI assistants can read, tested for accessibility. Elizabeth, NJ.',
}

const LEGAL = [
  ['Accessibility', 'Built and tested against WCAG 2.1 AA with automated checks, a keyboard and a screen reader, with a written list of anything left to fix'],
  ['Privacy and consent', 'Every tag listed with where its data goes, and no tracking before a visitor agrees'],
  ['Forms that lead to texts', 'A consent box on the form, and a page for the texting terms the phone carriers ask to see'],
  ["Your trade's details", 'The license and registration details your trade puts in its ads, on every page'],
  ['Privacy policy and terms', 'The words come from your lawyer or a policy service you choose. I build the pages and check that they match what the site does.'],
] as const
const WORK = [['jeymyramos', 'Jeymy Ramos'], ['zacapa-rum', 'Zacapa Rum'], ['smirnoff', 'Smirnoff'], ['galaxy-asset-management', 'Galaxy Asset Management']] as const
const STEPS = [
  { title: 'A first call', text: 'You tell me what the site has to bring in. It takes fifteen minutes and costs nothing.' },
  { title: 'The check', text: 'I check the site you have now and rank what to fix or rebuild.' },
  { title: 'The design first', text: 'You approve the design and the page list before I build anything.' },
  { title: 'The build', text: 'Built and tested on phones, with search, accessibility and privacy checked before launch.' },
  { title: 'Launch and a rescan', text: 'After launch I check the site again, and you get a dated record of what was checked, found and fixed.' },
  { title: 'Kept up, if you want it', text: 'For a monthly fee I check it again, send a short report and fix the small things that come back.' },
]
const COSTS = [
  ['The first check', 'free'],
  ['Fixes', 'a fixed fee, quoted from the check'],
  ['A new site', 'a fixed fee, half at the start and half at launch'],
  ['Kept up', 'an optional monthly fee'],
  ['Running costs', "hosting, domain and software in your business's name, billed by each provider at its prices"],
] as const
const QUESTIONS = [
  ['Can you fix the site I have instead of building a new one?', "Often, yes. The free check shows what's worth fixing. If fixes are enough, I quote the fixes, not a new site."],
  ['Will a new site lose my place on Google?', 'I move every page you have to its new address with a permanent redirect, so old links and search results keep working.'],
  [
    'Who owns the site?',
    "You do. The domain, the hosting and the accounts are in your business's name, and you get a written guide to how the site is built and updated. If you stop working with me, all of it stays with you.",
  ],
  ['How long does it take?', 'Your proposal gives a start date and a launch date before you commit.'],
] as const
const CHAPTERS = [
  { id: 'check', title: 'The check first' },
  { id: 'search', title: 'Search and AI' },
  { id: 'legal', title: 'The legal side' },
  { id: 'work', title: 'Work' },
  { id: 'runs', title: 'How it runs' },
  { id: 'cost', title: 'What it costs' },
  { id: 'questions', title: 'Questions' },
  { id: 'book', title: 'Book 15 minutes' },
]

/** Websites: the Audits painting alone on top, the offer on paper under it, then eight centred chapters that start with the free check. */
export default function WebsitesPage() {
  const art = PAINTED.audits
  const crop = PAGE_CROPS.audits
  return (
    <article className="page inner-page body-a a-page a-page--websites">
      <Entrances />
      <Hero
        far={art.far}
        near={art.near}
        focus={[crop.at[0], cropFocusY(crop)]}
        farFocus={[0.5, 0.5]}
        crop={crop}
        sun={art.sun}
        sunPhone={art.sunPhone}
        sunAt={[35, 24]}
        mark={<InkPlate plate="title-websites" reveal="load" delay={0.6} duration={1.2} />}
        label={<><Dot />Websites</>}
        title="A website people find, trust and call."
        sentence
        lead={
          <p>
            I design and build websites made to be found on Google and in AI answers, fast on any phone and tested for accessibility. Your site
            will look like your business, not like mine.
          </p>
        }
        koi={{ from: [26, 40], to: [87, 80], heading: 22 }}
      >
        <div className="a-actions">
          <BookButton />
          <a href={`mailto:${person.email}`} className="a-mail">{person.email}</a>
        </div>
      </Hero>
      <div className="a-body">
        <ChapterIndex items={CHAPTERS} />

        <Chapter id="check" title="The check first" number={1}>
          <Rise as="p" className="a-statement">Find what your website leaks, blocks or misses, before someone else does.</Rise>
          <Rise className="a-copy">
            <p>
              I check the site you have now: how it shows up on Google and in AI answers, what breaks on a phone, what could draw an accessibility
              demand letter, and what it sends to ad platforms before a visitor agrees. The check reads your public pages only. You get what I found
              by email, with screenshots and a ranked list of fixes. The first check is free.
            </p>
          </Rise>
          <Rise as="p" className="a-note">
            For medical practices: <Link className="a-more" href="/healthcare">privacy and accessibility fixes</Link>
          </Rise>
        </Chapter>

        <Chapter id="search" title="Search and AI" number={2}>
          <Rise as="p" className="a-statement">I make your site easy for Google and AI assistants to read. Nobody can guarantee a mention in an AI answer, and I don&apos;t.</Rise>
          <Rise className="a-copy">
            <p>
              Google&apos;s AI Overviews and AI Mode, ChatGPT, Perplexity and Copilot answer from pages they can read. I make sure yours can be
              crawled, keeps its words in the page itself, and says plainly what your business does, where and for whom.
            </p>
            <p>Many AI agents that browse for people read a page through the same structure screen readers use, so accessibility work helps them too.</p>
          </Rise>
        </Chapter>

        <Chapter id="legal" title="The legal side" number={3}>
          <Rise as="p" className="a-statement">Accessibility, consent and the details your trade has to show are built in and checked before launch.</Rise>
          <Facts items={[...LEGAL]} />
          <Rise as="p" className="a-note">
            I find and fix the technical side: what your website sends, to whom and when, and whether people can use it. Whether it meets a law is
            your lawyer&apos;s call. This isn&apos;t legal advice.
          </Rise>
        </Chapter>

        <Chapter id="work" title="Work" number={4}>
          <Rise className="a-copy">
            <p>
              As lead engineer at Thorium Digital I&apos;ve built Diageo&apos;s brand sites, from the Guinness and Smirnoff rebuilds to Zacapa, which I
              took through Diageo&apos;s Technical Assessment. Your site gets the same checks, sized for your business.
            </p>
          </Rise>
          <Rise as="ul" className="a-entries">
            {WORK.map(([slug, name]) => {
              const project = getProject(slug)
              const agency = project?.category === 'diageo' || project?.category === 'galaxy'
              return (
                <li key={slug} className="a-entry">
                  <h3 className="a-entry__name"><Link href={`/work/${slug}`}>{name}</Link></h3>
                  {project?.label ? <p className="a-entry__text">{project.label}</p> : null}
                  <p className="a-entry__meta">
                    {agency ? <span>{project.client}, at Thorium Digital</span> : null}
                    <span>{project?.years ?? ''}</span>
                  </p>
                </li>
              )
            })}
          </Rise>
          <Rise className="a-out">
            <ArrowLink href="/work">All work</ArrowLink>
          </Rise>
        </Chapter>

        <Chapter id="runs" title="How it runs" number={5}>
          <Rise as="ol" className="a-rows a-rows--named">
            {STEPS.map((row) => (
              <li key={row.title}>
                <h3 className="a-rows__name">{row.title}</h3>
                <p className="a-rows__text">{row.text}</p>
              </li>
            ))}
          </Rise>
        </Chapter>

        <Chapter id="cost" title="What it costs" number={6}>
          <Rise as="p" className="a-statement">Flat fees, agreed before any work starts.</Rise>
          <Facts items={[...COSTS]} />
          <Rise as="p" className="a-note">You get a written proposal with all of it before any work starts.</Rise>
        </Chapter>

        <Chapter id="questions" title="Questions" number={7}>
          <Rise className="a-faq">
            {QUESTIONS.map(([question, answer]) => (
              <details key={question} className="a-faq__item">
                <summary className="a-faq__question">
                  <span className="a-faq__text">{question}</span>
                  <span className="a-faq__sign" aria-hidden="true" />
                </summary>
                <p className="a-faq__answer">{answer}</p>
              </details>
            ))}
          </Rise>
        </Chapter>

        <Chapter id="book" title="Book 15 minutes" number={8} accent>
          <Rise as="p" className="a-statement">Start with a free check of the site you have now.</Rise>
          <Rise className="a-actions a-actions--close">
            <BookButton large />
            <a href={`mailto:${person.email}`} className="a-mail">{person.email}</a>
          </Rise>
          <Rise className="a-cross">
            <p className="a-cross__line">Your website brings the requests in. An AI agent can draft the replies while you&apos;re on a job.</p>
            <ArrowLink href="/ai-agents">AI agents</ArrowLink>
          </Rise>
        </Chapter>
      </div>
    </article>
  )
}
