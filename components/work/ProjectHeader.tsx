import type { CSSProperties } from 'react'
import { InkPlate } from '@/components/Plate'
import { PaintedHead } from '@/components/page/PaintedHead'
import { NIGHT_PROJECTS, projectPainting } from '@/components/page/paintings'
import { paintings } from '@/content/paintings'
import type { Project } from '@/content/types'
import { pad } from '@/lib/format'

type Props = { project: Project; total: number }

/** The project opening: its painting full screen over the koi, a far layer, the sun, the number as the inscription and the record on paper. */
export function ProjectHeader({ project, total }: Props) {
  const art = projectPainting(project.slug, project.index, paintings[project.slug]?.[0])
  const night = NIGHT_PROJECTS.includes(project.slug)
  const mark = <InkPlate plate={`num-${project.index}`} className="painted__glyphs painted__number" reveal="load" delay={1.5} duration={1.4} />
  return (
    <PaintedHead
      page="project"
      art={art}
      heading={project.name}
      mark={mark}
      style={{ '--art-dx': art.shift[0], '--art-dy': art.shift[1], '--art-zoom': art.zoom, '--art-origin': art.origin } as CSSProperties}
      className={`painted--${art.side}${project.name.length > 16 ? ' painted--long' : ''}${night ? ' painted--night' : ''}`}
      label={<>{project.client ?? project.category} · {project.years}</>}
      lead={<p data-koi-avoid="">{project.what}</p>}
    >
      <p className="project-head__label t-body stone" data-koi-avoid="">{project.label}</p>
      <p className="painted__count label stone" data-koi-avoid=""><span>{pad(project.index)}</span> <span>/ {pad(total)}</span></p>
    </PaintedHead>
  )
}
