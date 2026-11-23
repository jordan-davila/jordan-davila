import type { CSSProperties } from 'react'
import type { Metadata } from 'next'
import { InkPlate } from '@/components/Plate'
import { Chapter, Facts, Rise } from '@/components/body-a/Chapter'
import { ChapterIndex } from '@/components/body-a/ChapterIndex'
import { Entrances } from '@/components/body-a/Entrances'
import { Hero } from '@/components/body-a/Hero'
import { BookButton } from '@/components/ui/BookButton'
import { Dot } from '@/components/ui/Dot'
import { person } from '@/content/person'

/** AI Workflows metadata. */
export const metadata: Metadata = {
  alternates: { canonical: '/workflows' },
  title: 'AI Workflows',
  description: 'AI workflows for a business: a week of its real work recorded, a ranked list of what AI should take over, and the first one built.',
}

const STEPS = [
  'A first call',
  "A week of your business's real work, recorded",
  'The ranked list',
  'One first build, in your own accounts',
  'The number, before and after',
  'Kept running, and the next one built',
]
const MARKS = ['AI does it', 'AI drafts it and a person approves', 'It stays with a person']
const TERMS = [
  ['First week', "your business's real work, recorded"],
  ['Recording', 'what is recorded and what stays private is agreed first'],
  ['You own', 'the accounts, the logins, a written guide'],
  ['A person approves', 'anything that sends money or messages a customer'],
] as const
const CHAPTERS = [
  { id: 'study-runs', title: 'How it runs' },
  { id: 'study-get', title: 'What you get' },
  { id: 'study-after', title: 'After the list' },
  { id: 'study-example', title: 'An example' },
  { id: 'study-terms', title: 'Terms' },
  { id: 'study-book', title: 'Book 15 minutes' },
]

/** AI Workflows: the cairn alone on top, the statement on paper under it, then six centred chapters. */
export default function WorkflowsPage() {
  return (
    <article className="page inner-page body-a a-page a-page--study">
      <Entrances />
      <Hero
        far="paint-ridge-far"
        near="paint-stones"
        focus={[0.5, 0.5]}
        farFocus={[0.5, 0.3]}
        sun={[0.66, 0.16]}
        sunPhone={[0.7, 0.14]}
        sunAt={[64, 18]}
        portrait
        mark={<InkPlate plate="title-workflows" reveal="load" delay={0.6} duration={1.2} />}
        label={<><Dot />AI Workflows</>}
        title="I watch how the work is really done, pick the few things worth automating, and build the first one."
        sentence
        lead={<p>A week of your business&apos;s real work, and a ranked list of what AI should take over.</p>}
        koi={{ from: [22, 36], to: [80, 80], heading: 20 }}
      >
        <div className="a-actions">
          <BookButton />
          <a href={`mailto:${person.email}`} className="a-mail">{person.email}</a>
        </div>
      </Hero>
      <div className="a-body">
        <ChapterIndex items={CHAPTERS} />

        <Chapter id="study-runs" title="How it runs" number={1}>
          <Rise className="a-copy">
            <p>I start with how your business actually runs. For a week its normal work is recorded as it happens and talked through with me. I list every task that repeats, how often it happens and how long it takes, and score each one: does automating it make money, save time or improve quality?</p>
          </Rise>
          <Rise as="ol" className="a-rows">{STEPS.slice(0, 3).map((step) => <li key={step}>{step}</li>)}</Rise>
        </Chapter>

        <Chapter id="study-get" title="What you get" number={2}>
          <Rise className="a-copy">
            <p>Your business gets the ranked list, with each task marked: AI does it, AI drafts it and a person approves, or it stays with a person. I recommend one to build first.</p>
          </Rise>
          <Rise as="ul" className="a-lines">{MARKS.map((mark) => <li key={mark}>{mark}</li>)}</Rise>
        </Chapter>

        <Chapter id="study-after" title="After the list" number={3}>
          <Rise as="p" className="a-statement">The first week ends with the list. What follows is your call.</Rise>
          <ol className="a-rows" start={4} style={{ counterReset: 'a-row 3' } as CSSProperties} data-a-rise="">
            {STEPS.slice(3).map((step) => <li key={step}>{step}</li>)}
          </ol>
        </Chapter>

        <Chapter id="study-example" title="An example" number={4}>
          <Rise className="a-copy">
            <p>An example, not a client. A plumbing business: a text back for every missed call (AI does it), an invoice drafted when a job is marked done (AI drafts it and a person approves), and the diagnosis (stays with a person).</p>
          </Rise>
        </Chapter>

        <Chapter id="study-terms" title="Terms" number={5}>
          <Facts items={[...TERMS]} />
        </Chapter>

        <Chapter id="study-book" title="Book 15 minutes" number={6} accent>
          <Rise className="a-actions a-actions--close">
            <BookButton large />
            <a href={`mailto:${person.email}`} className="a-mail">{person.email}</a>
          </Rise>
        </Chapter>
      </div>
    </article>
  )
}
