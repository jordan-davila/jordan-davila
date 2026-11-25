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

/** One row of a record table: what and who on the first line, where and any note on a quieter second line. */
function Row({ main, sub }: { main: string[]; sub: (string | undefined)[] }) {
  const line = (parts: (string | undefined)[]) => parts.filter(Boolean).map((part, i) => <span key={part}>{i ? <span aria-hidden="true"> · </span> : null}{part}</span>)
  return <><span className="a-fact__main">{line(main)}</span><span className="a-fact__sub">{line(sub)}</span></>
}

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
        koiBehind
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
            <p>For businesses I build sites and AI agents.</p>
            <p><Link className="a-more" href="/sites">Sites</Link><span aria-hidden="true"> · </span><Link className="a-more" href="/ai-agents">AI agents</Link></p>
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
          <Facts className="a-facts--rows" items={experience.map((entry) => [entry.when, <Row key={entry.when} main={[entry.where, entry.role]} sub={[entry.place, 'note' in entry ? entry.note : undefined]} />] as const)} />
        </Chapter>

        <Chapter id="skills" title="Skills" number={4}>
          <Facts items={skills.map((skill) => [skill.group, skill.items.join(', ')] as const)} />
        </Chapter>

        <Chapter id="education" title="Education and certifications" number={5}>
          <Facts className="a-facts--rows" items={education.map((entry) => [entry.when, <Row key={entry.when} main={[entry.school, entry.study]} sub={[entry.place]} />] as const)} />
          <Facts className="a-facts--names" items={certifications.map((certification) => [certification.name, certification.when] as const)} />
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
