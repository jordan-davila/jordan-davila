import { PageHead } from '@/components/page/PageHead'
import { paintings } from '@/content/paintings'
import type { Project } from '@/content/types'
import { pad } from '@/lib/format'

type Props = { project: Project; total: number }

/** The project record with its number plate and featured painting, without a year inscription. */
export function ProjectHeader({ project, total }: Props) {
  return <PageHead heading={project.name} number={project.index} painting={paintings[project.slug] ? project.slug : undefined} label={<>{project.client ?? project.category} · {project.years}</>} lead={<p>{project.what}</p>}>
    <p className="project-head__label t-body stone">{project.label}</p>
    <p className="page-opening__count label stone"><span>{pad(project.index)}</span> <span>/ {pad(total)}</span></p>
  </PageHead>
}
