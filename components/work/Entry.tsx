import { ProjectRows } from './ProjectRows'
import { PageSection as Section } from '@/components/page/PageSection'
import type { Project } from '@/content/types'

/** A short entry's opening, record and build details. */
export function Entry({ project }: { project: Project }) {
  const record = project.record.filter((paragraph) => paragraph !== project.what)
  return (
    <>
      <Section headingClass="t-name" id="overview" title="Overview" number={1}>
        <p className="lead" data-koi-avoid="">{project.what}</p>
        <ProjectRows items={record} />
      </Section>
      {project.built.length ? (
        <Section headingClass="t-name" id="built" title="What I built" number={2}>
          <ProjectRows items={project.built} />
        </Section>
      ) : null}
    </>
  )
}
