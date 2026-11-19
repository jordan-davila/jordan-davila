import Link from 'next/link'
import { InkPlate } from '@/components/Plate'
import { KanjiNumber } from '@/components/jp/KanjiNumber'
import { NIGHT_PROJECTS, PROJECT_ART } from '@/components/page/paintings'
import { paintings } from '@/content/paintings'
import type { Project } from '@/content/types'
import { PathSpots } from '@/components/page/PagePathPoint'
import { KOI_PATHS } from '@/components/page/paths'
import { DoorMotion } from './DoorMotion'

/** The next door: the next project's painting across the sheet, its number plate and its name. The name's link is stretched over the whole door. */
export function NextProject({ project }: { project: Project }) {
  const side = PROJECT_ART[project.slug]?.side === 'right' ? 'right' : 'left'
  const night = NIGHT_PROJECTS.includes(project.slug)
  const focus = paintings[project.slug] ?? [0.5, 0.5]
  return <nav aria-label="Next project" className={`door-leaf door-leaf--${side}${project.name.length > 26 ? ' door-leaf--long' : ''}`} data-door="" data-door-night={night ? '' : undefined}>
    <DoorMotion />
    <div className="door" data-no-feed="">
      <span className="door__art" aria-hidden="true">
        {paintings[project.slug] ? <InkPlate plate={`project-${project.slug}`} fit="cover" focus={focus} layer="under" reveal="enter" window={[0.98, 0.3]} className="door__painting" style={{ aspectRatio: 'auto' }} /> : null}
      </span>
      <p className="door__kicker label" data-koi-avoid="">Next · <KanjiNumber value={project.index} className="door__number" /></p>
      <div className="door__text">
        <p className="door__name t-title"><Link href={`/work/${project.slug}`} className="door__link" data-koi-avoid="">{project.name}</Link><InkPlate plate="mark-underline-1" tone="vermilion" reveal="manual" className="door__underline" /></p>
        <p className="door__label" data-koi-avoid="">{project.label}</p>
      </div>
    </div>
    <PathSpots spots={KOI_PATHS.project.next} />
  </nav>
}
