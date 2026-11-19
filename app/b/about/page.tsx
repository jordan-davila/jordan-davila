import type { Metadata } from 'next'
import Link from 'next/link'
import { InkPlate } from '@/components/Plate'
import { Hero, type HeroArt } from '@/components/body-b/Hero'
import { LanePoint } from '@/components/body-b/KoiPoint'
import { Ledger } from '@/components/body-b/Ledger'
import { Motion } from '@/components/body-b/Motion'
import { Rows, Section } from '@/components/body-b/Section'
import { person } from '@/content/person'
import { getProject } from '@/content/projects'
import { aiPractice, certifications, checks, education, experience, highlights, skills } from '@/content/record'

/** About metadata from v21. */
export const metadata: Metadata = {
  title: 'About',
  description:
    'Jordan Davila, senior web engineer in Elizabeth, New Jersey: experience, highlights, skills, certifications and education.',
}

const ART: HeroArt = { far: 'paint-about-far', near: 'paint-about-hero', nearFit: 'contain', focus: [0.5, 0.5], sun: [0.68, 0.16], sunPhone: [0.7, 0.2], koi: [80, 30], koiPhone: [78, 30], heading: 100 }

/** About, body version B: the biography beside the portrait, then the career record as a ledger. */
export default function AboutPageB() {
  const cut = aiPractice.indexOf('. ') + 1
  return (
    <article className="page inner-page body-b">
      <Hero title="About" mark="title-about" art={ART} lead={<p>{person.bio[0]}</p>}>
        {person.bio.slice(1).map((paragraph) => <p key={paragraph} className="b-hero__copy">{paragraph}</p>)}
      </Hero>
      <div className="b-body">
        <Section id="highlights" title="Highlights" number={1}>
          <Rows items={highlights.map((highlight) => <p key={highlight} className="b-copy">{highlight}</p>)} />
        </Section>
        <Section id="experience" title="Experience" number={2}>
          <Ledger
            labelledBy="experience"
            className="b-ledger--record"
            cols={[{ key: 'when', label: 'Dates' }, { key: 'name', label: 'Employer', head: true }, { key: 'meta', label: 'Role' }, { key: 'place', label: 'Place' }]}
            rows={experience.map((entry) => ({ id: entry.where + entry.when, cells: [entry.when, entry.where, entry.role, entry.place] }))}
          />
        </Section>
        <Section id="skills" title="Skills" number={3}>
          <Ledger
            labelledBy="skills"
            className="b-ledger--pairs"
            cols={[{ key: 'name', label: 'Group', head: true }, { key: 'text', label: 'Skills' }]}
            rows={skills.map((skill) => ({ id: skill.group, cells: [skill.group, skill.items.join(', ')] }))}
          />
        </Section>
        <Section id="certifications" title="Certifications" number={4}>
          <Ledger
            labelledBy="certifications"
            className="b-ledger--dated"
            cols={[{ key: 'when', label: 'Valid' }, { key: 'name', label: 'Certification', head: true }]}
            rows={certifications.map((certification) => ({ id: certification.name, cells: [certification.when, certification.name] }))}
          />
        </Section>
        <Section id="education" title="Education" number={5}>
          <Ledger
            labelledBy="education"
            className="b-ledger--record"
            cols={[{ key: 'when', label: 'Dates' }, { key: 'name', label: 'School', head: true }, { key: 'meta', label: 'Qualification' }, { key: 'place', label: 'Place' }]}
            rows={education.map((entry) => ({ id: entry.school, cells: [entry.when, entry.school, entry.study, entry.place] }))}
          />
        </Section>
        <Section id="about-checks" title="What I check" number={6}>
          <ol className="b-checks" role="list">
            {checks.map((check) => (
              <li key={check.id} className="b-checks__row" data-b-in="">
                <p className="b-checks__id">{check.id}</p>
                <div className="b-checks__main">
                  <h3 className="b-checks__area">{check.area}</h3>
                  <p className="b-copy">{check.means}</p>
                </div>
                <ul className="b-checks__links" aria-label={`Proof for ${check.area}`}>
                  {check.where.map((slug) => (
                    <li key={slug}><Link className="b-link" href={slug.startsWith('/') ? slug : `/work/${slug}`}>{slug === '/healthcare' ? 'Medical groups' : (getProject(slug)?.name ?? slug)}</Link></li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </Section>
        <Section id="ai-practice" title="How I work with AI" number={7}>
          <p className="b-lead">{aiPractice.slice(0, cut)}</p>
          <p className="b-copy">{aiPractice.slice(cut + 1)}</p>
        </Section>
        <section className="b-sec b-sec--close" data-b-in="">
          <div className="b-sec__rail" />
          <div className="b-sec__body b-close">
            <a className="b-download" href={person.resume}>
              <span className="b-download__label">Download résumé</span>
              <svg className="b-download__arrow" viewBox="0 0 10 44" aria-hidden="true"><path d="M5 0v43M1 38.5l4 4.5 4-4.5" vectorEffect="non-scaling-stroke" /></svg>
            </a>
            <InkPlate plate="stamp-seal" className="b-close__seal" layer="over" reveal="enter" window={[0.92, 0.66]} tone="vermilion" rotate={-4} />
          </div>
          <LanePoint y={60} />
        </section>
      </div>
      <Motion />
    </article>
  )
}
