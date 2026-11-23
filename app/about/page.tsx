import type { Metadata } from 'next'
import Link from 'next/link'
import { InkPlate } from '@/components/Plate'
import { Chapter, Facts, Rise } from '@/components/body-a/Chapter'
import { ChapterIndex } from '@/components/body-a/ChapterIndex'
import { Entrances } from '@/components/body-a/Entrances'
import { Hero } from '@/components/body-a/Hero'
import { KoiPoint } from '@/components/body-a/KoiPoint'
import { person } from '@/content/person'
import { certifications, education, experience, highlights, skills, systems } from '@/content/record'

/** About metadata. */
export const metadata: Metadata = {
  alternates: { canonical: '/about' },
  title: 'About',
  description:
    'Jordan Davila, AI engineer in Elizabeth, New Jersey: experience, highlights, skills, certifications and education.',
}

const CHAPTERS = [
  { id: 'systems', title: 'The systems I run' },
  { id: 'highlights', title: 'Highlights' },
  { id: 'experience', title: 'Experience' },
  { id: 'skills', title: 'Skills' },
  { id: 'education', title: 'Education and certifications' },
]

/** About: the portrait alone on top, then the biography and the career record as centred chapters. */
export default function AboutPage() {
  const [opening, ...rest] = systems
  const cut = opening.indexOf('. ') + 1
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
        koi={{ from: [19, 30], to: [80, 78], heading: 18 }}
      />
      <div className="a-body">
        <ChapterIndex items={CHAPTERS} />
        <section className="a-intro" aria-label="Biography">
          <Rise className="a-copy">{person.bio.slice(1).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</Rise>
          <Rise className="a-copy a-copy--study">
            <p>For businesses I build AI agents: I study how the work is really done, pick the few things worth handing to an agent, and build the first one.</p>
            <p><Link className="a-more" href="/ai-agents">How it works</Link></p>
          </Rise>
          <KoiPoint x={90} y={50} at={0.5} size={13} />
        </section>

        <Chapter id="systems" title="The systems I run" number={1}>
          <Rise as="p" className="a-statement">{opening.slice(0, cut)}</Rise>
          <Rise className="a-copy"><p>{opening.slice(cut + 1)}</p>{rest.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</Rise>
        </Chapter>

        <Chapter id="highlights" title="Highlights" number={2}>
          <Rise as="ol" className="a-rows">{highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}</Rise>
        </Chapter>

        <Chapter id="experience" title="Experience" number={3}>
          <Rise as="ol" className="a-entries">
            {experience.map((entry) => (
              <li key={entry.where + entry.when} className="a-entry">
                <h3 className="a-entry__name">{entry.where}</h3>
                <p className="a-entry__text">{entry.role}</p>
                <p className="a-entry__meta"><span>{entry.when}</span><span>{entry.place}</span></p>
                {'note' in entry && entry.note ? <p className="a-entry__note">{entry.note}</p> : null}
              </li>
            ))}
          </Rise>
        </Chapter>

        <Chapter id="skills" title="Skills" number={4}>
          <Facts items={skills.map((skill) => [skill.group, skill.items.join(', ')] as const)} />
        </Chapter>

        <Chapter id="education" title="Education and certifications" number={5}>
          <Rise as="ul" className="a-entries">
            {education.map((entry) => (
              <li key={entry.school} className="a-entry">
                <h3 className="a-entry__name">{entry.school}</h3>
                <p className="a-entry__text">{entry.study}</p>
                <p className="a-entry__meta"><span>{entry.when}</span><span>{entry.place}</span></p>
              </li>
            ))}
          </Rise>
          <Rise as="ul" className="a-entries a-entries--tight">
            {certifications.map((certification) => (
              <li key={certification.name} className="a-entry">
                <h3 className="a-entry__name">{certification.name}</h3>
                <p className="a-entry__meta"><span>{certification.when}</span></p>
              </li>
            ))}
          </Rise>
        </Chapter>

        <div className="a-close" aria-hidden="true">
          <span className="a-close__stem" />
          <InkPlate plate="stamp-seal" className="a-close__seal" layer="over" reveal="enter" window={[0.92, 0.7]} tone="vermilion" rotate={-4} />
          <KoiPoint x={90} y={40} at={0.5} size={13} />
        </div>
      </div>
    </article>
  )
}
