import Link from 'next/link'
import { TallFrame } from '@/components/frame/TallFrame'
import { KanjiNumber } from '@/components/jp/KanjiNumber'
import { getProject } from '@/content/projects'

/** A home project's frame and its adjacent record, using the panel-three type roles. */
export function ProjectFrame({ slug, className, backing }: { slug: string; className?: string; backing?: boolean }) {
  const project = getProject(slug)
  if (!project) return null
  const href = `/work/${project.slug}`
  return (
    <div className={`home-project ${className ?? ''}`} data-no-feed="">
      <TallFrame href={href} label={project.name} slug={project.slug} backing={backing} />
      <div className="work-item__text" data-koi-avoid="">
        <KanjiNumber value={project.index} />
        <h3 className="work-item__name t-name">
          <Link href={href} tabIndex={-1}>
            {project.name}
          </Link>
        </h3>
        <p className="work-item__years label stone">{project.years}</p>
        <p className="work-item__label t-body">{project.label}</p>
        <p className="work-item__what t-body stone">{project.what}</p>
      </div>
    </div>
  )
}
