import type { Metadata } from 'next'
import Link from 'next/link'
import { InkPlate } from '@/components/Plate'
import { Break, Copy, FolioPage, Hero, Lane, Pull, Section } from '@/components/body-c/Folio'
import { person } from '@/content/person'
import { getProject } from '@/content/projects'
import { aiPractice, certifications, checks, education, experience, highlights, skills } from '@/content/record'

/** About metadata, as the source page. */
export const metadata: Metadata = {
  title: 'About',
  description:
    'Jordan Davila, senior web engineer in Elizabeth, New Jersey: experience, highlights, skills, certifications and education.',
}

const ART = { far: 'paint-about-far', near: 'paint-about-hero', focus: [0.5, 0.04] as [number, number], sun: [0.6, 0.11] as [number, number], sunPhone: [0.66, 0.2] as [number, number], portrait: true }

/** About, body version C: the biography and the career record set as a magazine feature. */
export default function AboutPageC() {
  const cut = aiPractice.indexOf('. ') + 1
  return (
    <FolioPage className="c-about">
      <Hero
        art={ART}
        title="About"
        cue={false}
        mark={<InkPlate plate="title-about" className="c-hero__glyphs" reveal="load" delay={0.9} duration={1.2} />}
        lead={<p>{person.bio[0]}</p>}
      />

      <Section className="c-sec--bio">
        {person.bio.slice(1).map((paragraph) => <Pull key={paragraph}>{paragraph}</Pull>)}
      </Section>

      <Section id="highlights" title="Highlights" number={1}>
        <ol className="c-points c-points--two">
          {highlights.map((highlight) => <li key={highlight} className="c-point" data-rise=""><p className="c-point__lead">{highlight}</p></li>)}
        </ol>
      </Section>

      <Section id="experience" title="Experience" number={2}>
        <table className="c-table" aria-labelledby="experience" data-rise="">
          <tbody>
            {experience.map((entry) => (
              <tr key={entry.where + entry.when}>
                <td className="c-table__when c-small">{entry.when}</td>
                <th scope="row" className="c-table__name">{entry.where}</th>
                <td className="c-table__meta">{entry.role}</td>
                <td className="c-table__place c-small">{entry.place}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>

      <Section id="skills" title="Skills" number={3}>
        <dl className="c-defs" data-rise="">
          {skills.map((skill) => (
            <div key={skill.group} className="c-def">
              <dt className="c-def__term">{skill.group}</dt>
              <dd className="c-def__text">{skill.items.join(', ')}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <div className="c-spread">
        <Break />
        <section className="c-spread__half" aria-labelledby="certifications">
          <header className="c-sec__head" data-rise="">
            <h2 id="certifications" className="c-h2">Certifications</h2>
            <InkPlate plate="num-4" className="c-sec__num" layer="over" reveal="enter" window={[0.98, 0.8]} />
          </header>
          <table className="c-table c-table--narrow" aria-labelledby="certifications" data-rise="">
            <tbody>
              {certifications.map((certification) => (
                <tr key={certification.name}>
                  <td className="c-table__when c-small">{certification.when}</td>
                  <th scope="row" className="c-table__name">{certification.name}</th>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <section className="c-spread__half" aria-labelledby="education">
          <header className="c-sec__head" data-rise="">
            <h2 id="education" className="c-h2">Education</h2>
            <InkPlate plate="num-5" className="c-sec__num" layer="over" reveal="enter" window={[0.98, 0.8]} />
          </header>
          <table className="c-table c-table--narrow" aria-labelledby="education" data-rise="">
            <tbody>
              {education.map((entry) => (
                <tr key={entry.school}>
                  <td className="c-table__when c-small">{entry.when}</td>
                  <th scope="row" className="c-table__name">{entry.school}</th>
                  <td className="c-table__meta">{entry.study}</td>
                  <td className="c-table__place c-small">{entry.place}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <Lane />
      </div>

      <Section id="about-checks" title="What I check" number={6}>
        <ol className="c-points c-points--two c-points--checks">
          {checks.map((check) => (
            <li key={check.id} className="c-point" data-rise="">
              <p className="c-point__id c-small">{check.id}</p>
              <h3 className="c-point__title">{check.area}</h3>
              <p className="c-point__text">{check.means}</p>
              <ul className="c-point__links" aria-label={`Proof for ${check.area}`}>
                {check.where.map((slug) => (
                  <li key={slug}><Link href={slug.startsWith('/') ? slug : `/work/${slug}`}>{slug === '/healthcare' ? 'Medical groups' : (getProject(slug)?.name ?? slug)}</Link></li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="ai-practice" title="How I work with AI" number={7}>
        <Pull>{aiPractice.slice(0, cut)}</Pull>
        <Copy>{aiPractice.slice(cut + 1)}</Copy>
      </Section>

      <Section className="c-sec--close">
        <p className="c-close" data-rise="">
          <a className="c-close__link" href={person.resume}>
            <span>Download résumé</span>
            <svg className="c-close__arrow" viewBox="0 0 10 44" aria-hidden="true"><path d="M5 0v43M1 38.5l4 4.5 4-4.5" vectorEffect="non-scaling-stroke" /></svg>
          </a>
          <InkPlate plate="stamp-seal" className="c-close__stamp" layer="over" reveal="enter" window={[0.94, 0.7]} tone="vermilion" rotate={-4} />
        </p>
      </Section>
    </FolioPage>
  )
}
