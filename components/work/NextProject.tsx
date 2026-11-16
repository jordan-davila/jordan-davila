import { paintings } from '@/content/paintings'
import Link from 'next/link'
import { TallFrame } from '@/components/frame/TallFrame'
import { KanjiNumber } from '@/components/jp/KanjiNumber'
import type { Project } from '@/content/types'

/** The next project, with a tall frame and a separate resting space. */
export function NextProject({ project }: { project: Project }) {
  return <nav aria-label="Next project" className="next grid-12">
    <div className="next__text" data-koi-avoid=""><p className="label stone next__kicker" data-koi-avoid="">Next · <KanjiNumber value={project.index} /></p><p className="next__title t-title" data-koi-avoid=""><Link href={`/work/${project.slug}`}>{project.name}</Link></p><p className="next__label t-body stone" data-koi-avoid="">{project.label}</p></div>
    {paintings[project.slug] ? <TallFrame className="next__frame" href={`/work/${project.slug}`} label={project.name} slug={project.slug} /> : null}
    <div className="next__anchor" data-koi-anchor="" data-koi-size="26" aria-hidden="true" />
  </nav>
}
