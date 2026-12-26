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
import { person } from '@/content/person'
import { JsonLd } from '@/lib/seo/JsonLd'
import { pageMeta } from '@/lib/seo/meta'

/** Sites metadata. */
export const metadata = pageMeta('sites')

const LEGAL = [
  ['Accessibility', 'Tested against WCAG 2.1 AA with automated checks, a keyboard and a screen reader'],
  ['Privacy and consent', 'No tracking before a visitor agrees, and every tag listed with where its data goes'],
  ['Forms that lead to texts', 'A consent box on the form, and a page for the texting terms the phone carriers ask to see'],
  ['Your trade’s details', 'The license and registration details your trade puts in its ads, on every page'],
  ['Privacy policy and terms', 'The words come from your lawyer or a policy service you choose. I check that they match what the site does.'],
] as const
const STEPS = [
  { title: 'A first call', text: 'You tell me what the site has to bring in. It takes fifteen minutes and costs nothing.' },
  { title: 'The check', text: 'I check the site you have now and rank what to fix or rebuild.' },
  { title: 'The design first', text: 'You approve the design and the page list before I build anything.' },
  { title: 'The build', text: 'Built and tested on phones, with search, accessibility and privacy checked before launch.' },
  { title: 'Launch and a rescan', text: 'After launch I check the site again, and you get a dated record of what was checked, found and fixed.' },
]
const COSTS = [
  ['The first check', 'free'],
  ['Fixes', 'a fixed fee, quoted from the check'],
  ['A new site', 'a fixed fee, half at the start and half at launch'],
  ['Kept up', 'an optional monthly fee. I check the site again, send a short report and fix the small things that come back.'],
  ['Running costs', 'hosting, domain and software in your business’s name, billed by each provider at its prices'],
] as const
const QUESTIONS = [
  ['Can you fix the site I have instead of building a new one?', 'Often, yes. The free check shows what’s worth fixing. If fixes are enough, I quote the fixes, not a new site.'],
  ['Will a new site lose my place on Google?', 'I move every page you have to its new address with a permanent redirect, so old links and search results keep working.'],
  [
    'Who owns the site?',
    'You do. The domain, the hosting and the accounts are in your business’s name, and you get a written guide to how the site is built and updated. If you stop working with me, all of it stays with you.',
  ],
  ['How long does it take?', 'Your proposal gives a start date and a launch date before you commit.'],
  [
    'Who do you work with, and where?',
    'Small businesses. I’m in Elizabeth, New Jersey, but the check comes by email and the calls are online, so you don’t have to be nearby. You talk to the person who does the work.',
  ],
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

/** Sites: the Audits painting alone on top, the offer on paper under it, then eight centred chapters that start with the free check. */
export default function SitesPage() {
  const art = PAINTED.audits
  const crop = PAGE_CROPS.audits
  return (
    <article className="page inner-page body-a a-page a-page--sites">
      <Entrances />
      <Hero
        far={art.far}
        near={art.near}
        focus={[crop.at[0], cropFocusY(crop)]}
        farFocus={[0.5, 0.5]}
        crop={crop}
        centerpiece
        sun={art.sun}
        sunPhone={art.sunPhone}
        sunAt={[35, 24]}
        mark={<InkPlate plate="title-websites" reveal="load" delay={0.6} duration={1.2} />}
        title="Sites built for AI search, accessibility and the legal details."
        sentence
        acts="row" lines={{ mark: 5, title: 2, lead: 4 }}
        lead={
          <p>
            Showing up on Google is expected now. I build your site so AI assistants like ChatGPT can read it, with accessibility, consent and the
            details your trade has to show checked before launch. It will look like your business, not like mine.
          </p>
        }
        koi={{ from: [23, 38], to: [87, 80], heading: 18, tall: [[23, 54], [86, 97]] }}
      >
        <div className="a-actions">
          <BookButton />
          <a href={`mailto:${person.email}`} className="a-mail">{person.email}</a>
        </div>
      </Hero>
      <div className="a-body">
        <ChapterIndex items={CHAPTERS} />

        <Chapter id="check" title="The check first" number={1}>
          <Rise as="p" className="a-statement">Find what your site leaks, blocks or misses, before someone else does.</Rise>
          <Rise className="a-copy">
            <p>
              I check how your site shows up on Google and in AI answers, what breaks on a phone, what could draw an accessibility demand letter, and
              what it sends to ad platforms before a visitor agrees. You get a ranked list of fixes by email, with screenshots. The first check is
              free.
            </p>
          </Rise>
          <Rise className="a-out">
            <ArrowLink href="/sites/check">See the check of this site</ArrowLink>
          </Rise>
          <Rise as="p" className="a-note">
            For medical practices: <Link className="a-more" href="/healthcare">privacy and accessibility fixes</Link>
          </Rise>
        </Chapter>

        <Chapter id="search" title="Search and AI" number={2}>
          <Rise as="p" className="a-statement">I make your site easy for Google and AI assistants to read. Nobody can guarantee a mention in an AI answer, and I don’t.</Rise>
          <Rise className="a-copy">
            <p>
              Google’s AI Overviews and AI Mode, ChatGPT, Perplexity and Copilot answer from pages they can read. I make sure yours can be
              crawled, keeps its words in the page itself, and says plainly what your business does, where and for whom.
            </p>
          </Rise>
        </Chapter>

        <Chapter id="legal" title="The legal side" number={3}>
          <Rise as="p" className="a-statement">Accessibility, consent and the details your trade has to show are built in and checked before launch.</Rise>
          <Facts items={[...LEGAL]} />
          <Rise as="p" className="a-note">Whether it meets a law is your lawyer’s call. This isn’t legal advice.</Rise>
        </Chapter>

        <Chapter id="work" title="Work" number={4}>
          <Rise className="a-copy">
            <p>
              As lead engineer at Thorium Digital I’ve built Diageo’s brand sites, from the Guinness and Smirnoff rebuilds to Zacapa, which I
              took through Diageo’s Technical Assessment. Your site gets the same checks, sized for your business.
            </p>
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
          </Rise>
        </Chapter>
      </div>
      <JsonLd page="sites" />
    </article>
  )
}
