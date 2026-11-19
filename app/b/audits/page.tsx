import type { Metadata } from 'next'
import Link from 'next/link'
import { Hero, type HeroArt } from '@/components/body-b/Hero'
import { Ledger } from '@/components/body-b/Ledger'
import { Motion } from '@/components/body-b/Motion'
import { Rows, Section } from '@/components/body-b/Section'
import { PAINTED } from '@/components/page/paintings'
import { BookButton } from '@/components/ui/BookButton'
import { person } from '@/content/person'
import { getProject } from '@/content/projects'
import { checks } from '@/content/record'

/** Original service metadata from v21. */
export const metadata: Metadata = {
  title: 'Website audits',
  description:
    'Find what your website leaks, blocks or misses, before someone else does. Website audits and fixes for regulated businesses. No legal advice.',
}

const ART: HeroArt = { far: PAINTED.audits.far, near: PAINTED.audits.near, focus: PAINTED.audits.focus, sun: [0.52, 0.16], sunPhone: PAINTED.audits.sunPhone, koi: [34, 30], koiPhone: [34, 30], heading: 15 }
const STEPS = ['A free evidence check', 'The audit', 'The fix', 'A rescan with a written record', 'Optional monthly monitoring']
const PROOF = [['site-audits', 'Site Audits'], ['zacapa-rum', 'Zacapa Rum'], ['smirnoff', 'Smirnoff']] as const

/** Website audits, body version B: the offer beside the painting, then the checks, audience, process and proof as a ledger. */
export default function AuditsPageB() {
  return (
    <article className="page inner-page body-b">
      <Hero
        title="Find what your website leaks, blocks or misses, before someone else does."
        scale="sentence"
        kicker="Website audits"
        mark="title-audits"
        art={ART}
        lead={<p>I build websites for Diageo&apos;s brands under their legal, accessibility and claims-review rules. I check other businesses&apos; sites the same way.</p>}
      >
        <div className="b-actions">
          <BookButton />
          <a href={`mailto:${person.email}`} className="b-mail">{person.email}</a>
        </div>
      </Hero>
      <div className="b-body">
        <Section id="audit-checks" title="What I check" number={1}>
          <ol className="b-checks b-checks--plain" role="list">
            {checks.map((check, index) => (
              <li key={check.area} className="b-checks__row" data-b-in="">
                <p className="b-checks__id" aria-hidden="true">{String(index + 1).padStart(2, '0')}</p>
                <div className="b-checks__main">
                  <h3 className="b-checks__area">{check.area}</h3>
                  <p className="b-copy">{check.means}</p>
                </div>
              </li>
            ))}
          </ol>
        </Section>
        <Section id="audit-who" title="Who it’s for" number={2}>
          <Rows
            ordered={false}
            items={[
              <p key="spirits" className="b-rows__name">Spirits and beverage brands</p>,
              <p key="medical" className="b-rows__name"><Link className="b-link" href="/healthcare" prefetch={false}>Medical groups</Link></p>,
              <p key="other" className="b-rows__name">Other regulated businesses</p>,
            ]}
          />
        </Section>
        <Section id="audit-process" title="How it works" number={3}>
          <Rows items={STEPS.map((step) => <p key={step} className="b-rows__name">{step}</p>)} />
        </Section>
        <Section id="audit-proof" title="Proof" number={4}>
          <Ledger
            labelledBy="audit-proof"
            className="b-ledger--proof"
            cols={[{ key: 'when', label: 'Years' }, { key: 'name', label: 'Project', head: true }, { key: 'meta', label: 'What it covers' }]}
            rows={PROOF.map(([slug, name]) => {
              const project = getProject(slug)
              return { id: slug, cells: [project?.years ?? '', <Link key={slug} className="b-link" href={`/work/${slug}`}>{name}</Link>, project?.label] }
            })}
          />
        </Section>
        <Section id="audit-book" title="Book 15 minutes" className="b-sec--book">
          <div className="b-actions">
            <BookButton large />
            <a href={`mailto:${person.email}`} className="b-mail">{person.email}</a>
          </div>
          <p className="b-note">No legal advice.</p>
        </Section>
      </div>
      <Motion />
    </article>
  )
}
