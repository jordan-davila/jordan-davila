import { PageHead } from '@/components/page/PageHead'
import type { Project } from '@/content/types'
import { pad } from '@/lib/format'

type Props = { project: Project; total: number }

/** The project record with its number plate and painting, without a year inscription. */
export function ProjectHeader({ project, total }: Props) {
  return <PageHead heading={project.name} number={project.index} painting={project.slug} label={<>{project.client ?? project.category} · {project.years}</>} lead={<p data-koi-avoid="">{project.what}</p>}>
    <p className="project-head__label t-body stone" data-koi-avoid="">{project.label}</p>
    <p className="page-opening__count label stone" data-koi-avoid=""><span>{pad(project.index)}</span> <span>/ {pad(total)}</span></p>
  </PageHead>
}
