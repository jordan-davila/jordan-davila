import type { Metadata } from 'next'
import Link from 'next/link'
import { InkPlate } from '@/components/Plate'
import { Chapter, Rise } from '@/components/body-a/Chapter'
import { ChapterIndex } from '@/components/body-a/ChapterIndex'
import { Entrances } from '@/components/body-a/Entrances'
import { Hero } from '@/components/body-a/Hero'
import { PAGE_CROPS, cropFocusY } from '@/components/body-a/crops'
import { PAINTED } from '@/components/page/paintings'
import { BookButton } from '@/components/ui/BookButton'
import { Dot } from '@/components/ui/Dot'
import { person } from '@/content/person'
import { getProject } from '@/content/projects'
import { checks } from '@/content/record'

/** Audits metadata. */
export const metadata: Metadata = {
  alternates: { canonical: '/audits' },
  title: 'Website audits',
  description:
    'Find what your website leaks, blocks or misses, before someone else does. Website audits and fixes for regulated businesses. No legal advice.',
}

const STEPS = ['A free evidence check', 'The audit', 'The fix', 'A rescan with a written record', 'Optional monthly monitoring']
const PROOF = [['site-audits', 'Audit System'], ['zacapa-rum', 'Zacapa Rum'], ['smirnoff', 'Smirnoff']] as const
const CHAPTERS = [
  { id: 'audit-checks', title: 'What I check' },
  { id: 'audit-who', title: 'Who it’s for' },
  { id: 'audit-process', title: 'How it works' },
  { id: 'audit-proof', title: 'Proof' },
  { id: 'audit-book', title: 'Book 15 minutes' },
]

/** Audits: the painting alone on top, the offer on paper under it, then five centred chapters. */
export default function AuditsPage() {
  const art = PAINTED.audits
  const crop = PAGE_CROPS.audits
  return (
    <article className="page inner-page body-a a-page a-page--audits">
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
        mark={<InkPlate plate="title-audits" reveal="load" delay={0.6} duration={1.2} />}
        label={<><Dot />Website audits</>}
        title="Find what your website leaks, blocks or misses, before someone else does."
        sentence
        lead={
          <p>
            I build websites for Diageo&apos;s brands under their legal, accessibility and
            claims-review rules. I check other businesses&apos; sites the same way.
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

        <Chapter id="audit-checks" title="What I check" number={1}>
          <Rise as="ol" className="a-entries a-entries--counted">
            {checks.map((check) => (
              <li key={check.area} className="a-entry">
                <h3 className="a-entry__name">{check.area}</h3>
                <p className="a-entry__text">{check.means}</p>
              </li>
            ))}
          </Rise>
        </Chapter>

        <Chapter id="audit-who" title="Who it’s for" number={2}>
          <Rise as="ul" className="a-lines">
            <li>Spirits and beverage brands</li>
            <li><Link href="/healthcare" prefetch={false}>Medical groups</Link></li>
            <li>Other regulated businesses</li>
          </Rise>
        </Chapter>

        <Chapter id="audit-process" title="How it works" number={3}>
          <Rise as="ol" className="a-lines a-lines--counted">{STEPS.map((step) => <li key={step}>{step}</li>)}</Rise>
        </Chapter>

        <Chapter id="audit-proof" title="Proof" number={4}>
          <Rise as="ul" className="a-entries">
            {PROOF.map(([slug, name]) => {
              const project = getProject(slug)
              return (
                <li key={slug} className="a-entry">
                  <h3 className="a-entry__name"><Link href={`/work/${slug}`}>{name}</Link></h3>
                  {project?.label ? <p className="a-entry__text">{project.label}</p> : null}
                  <p className="a-entry__meta"><span>{project?.years ?? ''}</span></p>
                </li>
              )
            })}
          </Rise>
        </Chapter>

        <Chapter id="audit-book" title="Book 15 minutes" number={5} accent>
          <Rise className="a-actions a-actions--close">
            <BookButton large />
            <a href={`mailto:${person.email}`} className="a-mail">{person.email}</a>
          </Rise>
          <p className="a-note">No legal advice.</p>
        </Chapter>
      </div>
    </article>
  )
}
