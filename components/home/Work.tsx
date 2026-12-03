import { InkPlate } from '@/components/Plate'
import { KoiPathPoint } from './KoiPathPoint'
import { KoiSpot } from './KoiSpot'
import { placement } from './placement'
import Link from 'next/link'
import { TallFrame } from '@/components/frame/TallFrame'
import { KanjiNumber } from '@/components/jp/KanjiNumber'
import { KanjiTitle } from '@/components/jp/KanjiTitle'
import { getProject } from '@/content/projects'
import { ArrowLink } from '@/components/ui/ArrowLink'
import type { CSSProperties } from 'react'

type Item = { slug: string; drop: number; weight: number; textW: number }

/** The seven scrolls of the Work panel: where each hangs (design px from the top), its weight (so they bend out of step) and its text width, the longest line at 1440. */
const clients: Item[] = [
  { slug: 'zacapa-rum', drop: 166, weight: 1, textW: 249.0 },
  { slug: 'smirnoff', drop: 222, weight: 1.14, textW: 252.2 },
  { slug: 'guinness', drop: 180, weight: 0.9, textW: 248.7 },
  { slug: 'donjulio', drop: 228, weight: 1.07, textW: 250.7 },
]
const systems: Item[] = [
  { slug: 'site-audits', drop: 226, weight: 0.96, textW: 244.5 },
  { slug: 'thorium-tools', drop: 176, weight: 1.1, textW: 248.9 },
  { slug: 'alcohol-commerce-ai-assistant', drop: 220, weight: 0.93, textW: 242.9 },
]
const items = [...clients, ...systems]
const WORK = { stampW: 152, headingX: 36, headingY: 96, framesX: 500, systemsY: 60, allY: 676, dropMean: items.reduce((sum, item) => sum + item.drop, 0) / items.length }

/** The Work panel's last visible content from its left edge, as CSS: it follows the item gap, the scroll and text tweaks. */
export const workTail = `calc((${WORK.framesX} + var(--tw-work-items-x, 120) + ${items.reduce((sum, item) => sum + item.textW, 0)}) * var(--uw) + ${items.length} * (var(--frame-w) + var(--work-text-gap)) + ${items.length - 1} * var(--work-step))`

/** The same edge at the default tweaks, in design px: items x 120, scrolls 187, scroll to text 42, item gap 60 plus the rod's 7. */
export const WORK_TAIL = WORK.framesX + 120 + items.reduce((sum, item) => sum + item.textW, 0) + items.length * (187 + 42) + (items.length - 1) * (60 + 7)

function WorkItem({ item }: { item: Item }) {
  const project = getProject(item.slug)
  if (!project) return null
  const href = `/work/${project.slug}`
  return (
    <li className="work-item" data-no-feed="" style={{ '--drop': item.drop, '--text-w': item.textW } as CSSProperties}>
      <TallFrame href={href} label={project.name} slug={project.slug} hang={item.weight} />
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
        {project.slug === 'zacapa-rum' ? <InkPlate plate="stamp-passed" rotate={-8} tone="vermilion" window={[0.705, 0.66]} className="work-item__stamp" /> : null}
      </div>
    </li>
  )
}

/** Panel three: client work and the systems I built, as seven hanging scrolls with their text, then the ways to the full index, the web offer and the systems. */
export function Work() {
  return (
    <div className="work" style={placement(WORK)}>
      <div className="work__head">
        <KanjiTitle captionSide="right" captionAlign="end" caption="selectedWork" title="work" />
        <div className="work__title" data-koi-avoid="">
          <h2 className="label">Client work</h2>
          <p className="label stone">Diageo · since 2021 · at&nbsp;Thorium&nbsp;Digital</p>
        </div>
      </div>

      <div className="work__row">
        <ol className="work__list">
          {clients.map((item) => <WorkItem key={item.slug} item={item} />)}
        </ol>
        <div className="work__group" style={{ '--drop': systems[0].drop, '--last-text-w': systems[systems.length - 1].textW } as CSSProperties}>
          <div className="work__title work__title--systems" data-koi-avoid="">
            <h2 className="label">Systems</h2>
            <p className="label stone">2024 – 2026</p>
          </div>
          <ol className="work__list">
            {systems.map((item) => <WorkItem key={item.slug} item={item} />)}
          </ol>
          <ul className="work__all" data-koi-avoid="">
            <li><ArrowLink href="/work">All work</ArrowLink></li>
            <li><ArrowLink href="/sites">Sites for your business</ArrowLink></li>
            <li><ArrowLink href="/work?filter=systems">All AI and systems work</ArrowLink></li>
          </ul>
        </div>
      </div>

      <KoiSpot x={1372} y={730} phone={[26, 4]} weight={2} />
      <KoiSpot x={2436} y={730} weight={2} />
      <KoiSpot x={3495} y={760} size={30} weight={2} />
      <KoiPathPoint x={252} y={440} phone={[80, 6]} at={0.4} size={27} />
      <KoiPathPoint x={707} y={290} phone={[50, 22]} at={0.46} />
      <KoiPathPoint x={1121} y={125} phone={[77, 33]} at={0.53} />
      <KoiPathPoint x={1596} y={125} phone={[50, 47]} at={0.56} />
      <KoiPathPoint x={2062} y={340} phone={[72, 60]} at={0.5} />
      <KoiPathPoint x={2590} y={760} phone={[30, 74]} at={0.5} />
      <KoiPathPoint x={3120} y={660} phone={[75, 84]} at={0.5} />
      <KoiPathPoint x={3650} y={520} at={0.5} />
    </div>
  )
}
