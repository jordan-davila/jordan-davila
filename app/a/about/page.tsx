import type { Metadata } from 'next'
import Link from 'next/link'
import { InkPlate } from '@/components/Plate'
import { Chapter, Facts, Rise } from '@/components/body-a/Chapter'
import { ChapterIndex } from '@/components/body-a/ChapterIndex'
import { Entrances } from '@/components/body-a/Entrances'
import { Hero } from '@/components/body-a/Hero'
import { KoiPoint } from '@/components/body-a/KoiPoint'
import { person } from '@/content/person'
import { getProject } from '@/content/projects'
import { aiPractice, certifications, checks, education, experience, highlights, skills } from '@/content/record'

/** About metadata, as the source page. */
export const metadata: Metadata = {
  title: 'About',
  description:
    'Jordan Davila, senior web engineer in Elizabeth, New Jersey: experience, highlights, skills, certifications and education.',
}

const CHAPTERS = [
  { id: 'highlights', title: 'Highlights' },
  { id: 'experience', title: 'Experience' },
  { id: 'skills', title: 'Skills' },
  { id: 'certifications', title: 'Certifications' },
  { id: 'education', title: 'Education' },
  { id: 'about-checks', title: 'What I check' },
  { id: 'ai-practice', title: 'How I work with AI' },
]

/** Body version A of About: the portrait alone on top, then the biography and the career record as centred chapters. */
export default function AboutA() {
  const cut = aiPractice.indexOf('. ') + 1
  return (
    <article className="page inner-page body-a a-page a-page--about">
      <Entrances />
      <Hero
        far="paint-about-far"
        near="paint-about-hero"
        focus={[0.5, 0.5]}
        sun={[0.6, 0.11]}
        sunPhone={[0.66, 0.2]}
        sunAt={[58.5, 13]}
        portrait
        mark={<InkPlate plate="title-about" reveal="load" delay={0.6} duration={1.2} />}
        title="About"
        lead={<p>{person.bio[0]}</p>}
        koi={{ from: [24, 46], to: [80, 78], heading: 18, phone: [[30, 86], [78, 93]], sizePhone: 32 }}
      />
      <div className="a-body">
        <ChapterIndex items={CHAPTERS} />
        <section className="a-intro" aria-label="Biography">
          <Rise className="a-copy">{person.bio.slice(1).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</Rise>
          <KoiPoint x={90} y={50} at={0.5} size={13} />
        </section>

        <Chapter id="highlights" title="Highlights" number={1}>
          <Rise as="ol" className="a-rows">{highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}</Rise>
        </Chapter>

        <Chapter id="experience" title="Experience" number={2}>
          <Rise as="ol" className="a-entries">
            {experience.map((entry) => (
              <li key={entry.where + entry.when} className="a-entry">
                <h3 className="a-entry__name">{entry.where}</h3>
                <p className="a-entry__text">{entry.role}</p>
                <p className="a-entry__meta"><span>{entry.when}</span><span>{entry.place}</span></p>
              </li>
            ))}
          </Rise>
        </Chapter>

        <Chapter id="skills" title="Skills" number={3}>
          <Facts className="a-facts--long" items={skills.map((skill) => [skill.group, skill.items.join(', ')] as const)} />
        </Chapter>

        <Chapter id="certifications" title="Certifications" number={4}>
          <Rise as="ul" className="a-entries a-entries--tight">
            {certifications.map((certification) => (
              <li key={certification.name} className="a-entry">
                <h3 className="a-entry__name">{certification.name}</h3>
                <p className="a-entry__meta"><span>{certification.when}</span></p>
              </li>
            ))}
          </Rise>
        </Chapter>

        <Chapter id="education" title="Education" number={5}>
          <Rise as="ul" className="a-entries">
            {education.map((entry) => (
              <li key={entry.school} className="a-entry">
                <h3 className="a-entry__name">{entry.school}</h3>
                <p className="a-entry__text">{entry.study}</p>
                <p className="a-entry__meta"><span>{entry.when}</span><span>{entry.place}</span></p>
              </li>
            ))}
          </Rise>
        </Chapter>

        <Chapter id="about-checks" title="What I check" number={6}>
          <Rise as="ol" className="a-entries">
            {checks.map((check) => (
              <li key={check.id} className="a-entry">
                <p className="a-entry__id">{check.id}</p>
                <h3 className="a-entry__name">{check.area}</h3>
                <p className="a-entry__text">{check.means}</p>
                <ul className="a-links" aria-label={`Proof for ${check.area}`}>
                  {check.where.map((slug) => (
                    <li key={slug}><Link href={slug.startsWith('/') ? slug : `/work/${slug}`}>{slug === '/healthcare' ? 'Medical groups' : (getProject(slug)?.name ?? slug)}</Link></li>
                  ))}
                </ul>
              </li>
            ))}
          </Rise>
        </Chapter>

        <Chapter id="ai-practice" title="How I work with AI" number={7}>
          <Rise as="p" className="a-statement">{aiPractice.slice(0, cut)}</Rise>
          <Rise className="a-copy"><p>{aiPractice.slice(cut + 1)}</p></Rise>
        </Chapter>

        <section className="a-close" aria-label="Résumé">
          <span className="a-close__stem" aria-hidden="true" />
          <Rise as="p" className="a-close__line"><a className="a-cta" href={person.resume}>Download résumé</a></Rise>
          <InkPlate plate="stamp-seal" className="a-close__seal" layer="over" reveal="enter" window={[0.92, 0.7]} tone="vermilion" rotate={-4} />
          <KoiPoint x={90} y={40} at={0.5} size={13} />
        </section>
      </div>
    </article>
  )
}
