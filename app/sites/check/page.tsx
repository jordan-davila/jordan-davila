import Link from 'next/link'
import { InkPlate } from '@/components/Plate'
import { Chapter, Facts, Rise } from '@/components/body-a/Chapter'
import { ChapterIndex } from '@/components/body-a/ChapterIndex'
import { Entrances } from '@/components/body-a/Entrances'
import { Findings } from '@/components/body-a/Findings'
import { Hero } from '@/components/body-a/Hero'
import { BookButton } from '@/components/ui/BookButton'
import { check } from '@/content/check'
import { JsonLd } from '@/lib/seo/JsonLd'
import { pageMeta } from '@/lib/seo/meta'

/** The sample check's metadata. */
export const metadata = pageMeta('check')

const CHAPTERS = [
  { id: 'found', title: 'What it found' },
  { id: 'passed', title: 'What passed' },
  { id: 'yours', title: 'Check yours' },
  { id: 'book', title: 'Book 15 minutes' },
]

/** The sample of the free check, run on this site: the crane alone on top, the findings in rank order with what changed, what passed with the inspection stamp, five checks to do yourself and the booking button. */
export default function CheckPage() {
  return (
    <article className="page inner-page body-a a-page a-page--check">
      <Entrances />
      <Hero
        far="paint-about-far"
        near="paint-crane"
        focus={[0.5, 0.5]}
        farFocus={[0.5, 0.5]}
        portrait
        koiBehind
        mark={<InkPlate plate="title-audits" reveal="load" delay={0.6} duration={1.2} />}
        title={check.title}
        sentence
        acts="row" lines={{ mark: 2, title: 1, lead: 3 }}
        lead={<p>{check.lead}</p>}
        koi={{ from: [22, 34], to: [80, 80], heading: 16, phone: [[-2, -11], [80, 97]] }}
      >
        <div className="a-actions">
          <BookButton />
          <Link href="/sites" className="a-mail">Sites</Link>
        </div>
      </Hero>
      <div className="a-body">
        <ChapterIndex items={CHAPTERS} />

        <Chapter id="found" title="What it found" number={1}>
          <Findings items={check.findings} />
        </Chapter>

        <Chapter id="passed" title="What passed" number={2}>
          <Facts items={check.passed} />
          <div className="a-signed">
            <Rise className="a-signed__notes">
              <p>{check.limits}</p>
              <p>{check.method}</p>
              <p className="a-signed__date"><time dateTime={check.date}>{check.dateText}</time></p>
            </Rise>
            <span className="a-signed__stamp" data-a-press="" aria-hidden="true"><InkPlate plate="stamp-inspected" tone="vermilion" reveal="manual" /></span>
          </div>
        </Chapter>

        <Chapter id="yours" title="Check yours" number={3}>
          <Rise as="ol" className="a-rows a-rows--named">
            {check.yourself.map((row) => (
              <li key={row.title}>
                <h3 className="a-rows__name">{row.title}</h3>
                <p className="a-rows__text">{row.text}</p>
              </li>
            ))}
          </Rise>
        </Chapter>

        <Chapter id="book" title="Book 15 minutes" number={4} accent>
          <Rise as="p" className="a-statement">{check.close}</Rise>
          <Rise className="a-actions a-actions--close">
            <BookButton large />
          </Rise>
        </Chapter>
      </div>
      <JsonLd page="check" />
    </article>
  )
}
