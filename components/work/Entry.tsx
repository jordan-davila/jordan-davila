import { PageSection as Section } from '@/components/page/PageSection'
import type { Project } from '@/content/types'

/** A short entry's opening, record and build details. */
export function Entry({ project }: { project: Project }) {
  const record = project.record.filter((paragraph) => paragraph !== project.what)
  return (
    <>
      <Section id="overview" title="Overview">
        <p className="lead">{project.what}</p>
        {record.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </Section>
      {project.built.length ? (
        <Section id="built" title="What I built">
          <ul className="dash-list">
            {project.built.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </Section>
      ) : null}
    </>
  )
}
