import type { Metadata } from 'next'
import Link from 'next/link'
import { InkPlate } from '@/components/Plate'
import { FolioPage, Hero, Section } from '@/components/body-c/Folio'
import { PAINTED } from '@/components/page/paintings'
import { BookButton } from '@/components/ui/BookButton'
import { person } from '@/content/person'
import { getProject } from '@/content/projects'
import { checks } from '@/content/record'
import { PLATES, plateUrl } from '@/lib/ink/manifest'

/** Service metadata, as the source page. */
export const metadata: Metadata = {
  title: 'Website audits',
  description:
    'Find what your website leaks, blocks or misses, before someone else does. Website audits and fixes for regulated businesses. No legal advice.',
}

const STEPS = ['A free evidence check', 'The audit', 'The fix', 'A rescan with a written record', 'Optional monthly monitoring']
const PROOF = [['site-audits', 'Site Audits'], ['zacapa-rum', 'Zacapa Rum'], ['smirnoff', 'Smirnoff']] as const
const ART = { far: PAINTED.audits.far, near: PAINTED.audits.near, focus: [0.74, 0.3] as [number, number], sun: PAINTED.audits.sun, sunPhone: PAINTED.audits.sunPhone }

/** Website audits, body version C: the service set as a magazine feature. */
export default function AuditsPageC() {
  return (
    <FolioPage className="c-audits">
      <Hero
        art={ART}
        title="Find what your website leaks, blocks or misses, before someone else does."
        kicker="Website audits"
        mark={<InkPlate plate="title-audits" className="c-hero__glyphs" reveal="load" delay={0.9} duration={1.2} />}
        lead={
          <p>
            I build websites for Diageo&apos;s brands under their legal, accessibility and
            claims-review rules. I check other businesses&apos; sites the same way.
          </p>
        }
        aside={
          <div className="c-actions">
            <BookButton />
            <a href={`mailto:${person.email}`} className="c-mail">{person.email}</a>
          </div>
        }
      />

      <Section id="audit-checks" title="What I check" number={1}>
        <ol className="c-points c-points--two c-points--checks">
          {checks.map((check) => (
            <li key={check.area} className="c-point" data-rise="">
              <h3 className="c-point__title">{check.area}</h3>
              <p className="c-point__text">{check.means}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="audit-who" title="Who it’s for" number={2}>
        <ul className="c-pulls">
          <li className="c-pull" data-rise="">Spirits and beverage brands</li>
          <li className="c-pull" data-rise=""><Link href="/healthcare" prefetch={false}>Medical groups</Link></li>
          <li className="c-pull" data-rise="">Other regulated businesses</li>
        </ul>
      </Section>

      <Section id="audit-process" title="How it works" number={3}>
        <ol className="c-points c-points--rows">
          {STEPS.map((step) => <li key={step} className="c-point" data-rise=""><p className="c-point__lead">{step}</p></li>)}
        </ol>
      </Section>

      <Section id="audit-proof" title="Proof" number={4}>
        <table className="c-table c-table--proof" aria-labelledby="audit-proof" data-rise="">
          <tbody>
            {PROOF.map(([slug, name]) => {
              const project = getProject(slug)
              const src = plateUrl(PLATES[`project-${slug}`]?.ink)
              return (
                <tr key={slug}>
                  <td className="c-table__when c-small">{project?.years ?? ''}</td>
                  <th scope="row" className="c-table__name"><Link href={`/work/${slug}`}>{name}</Link></th>
                  <td className="c-table__meta">{project?.label}</td>
                  {/* eslint-disable-next-line @next/next/no-img-element -- a decorative plate thumbnail, lazy and sized by its box */}
                  <td className="c-table__thumb" aria-hidden="true">{src ? <span className="c-thumb"><img src={src} alt="" loading="lazy" decoding="async" draggable={false} /></span> : null}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </Section>

      <Section className="c-sec--book">
        <div className="c-book">
          <h2 id="audit-book" className="c-pull c-book__title" data-rise="">Book 15 minutes</h2>
          <div className="c-actions c-actions--large" data-rise="">
            <BookButton large />
            <a href={`mailto:${person.email}`} className="c-mail">{person.email}</a>
          </div>
          <p className="c-book__note" data-rise="">No legal advice.</p>
        </div>
      </Section>
    </FolioPage>
  )
}
