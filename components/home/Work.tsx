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

/** The four frames of panel three: where each hangs (vh from the top) and which slice of its recording it shows. */
const WORK = { stampW: 152, headingX: 36, headingY: 96, framesX: 500, frameGap: 64, allX: 2332, allY: 600 }
const frames = [
  { slug: 'zacapa-rum', drop: 166 },
  { slug: 'smirnoff', drop: 222 },
  { slug: 'guinness', drop: 180 },
  { slug: 'donjulio', drop: 228 },
]

/** Panel three: client work, as four tall frames with their text, the way to the full index and the way to the web offer. */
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

      <ol className="work__list">
        {frames.map((frame) => {
          const project = getProject(frame.slug)
          if (!project) return null
          const href = `/work/${project.slug}`
          return (
            <li
              key={project.slug}
              className="work-item"
              data-no-feed=""
              style={{ '--drop': frame.drop } as CSSProperties}
            >
              <TallFrame
                href={href}
                label={project.name}
                slug={project.slug}
              />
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
        })}
      </ol>

      <ul className="work__all" data-koi-avoid="">
        <li><ArrowLink href="/work">All work</ArrowLink></li>
        <li><ArrowLink href="/websites">Websites for your business</ArrowLink></li>
      </ul>

      <KoiSpot x={1420} y={724} phone={[26, 7]} weight={2} />
      <KoiSpot x={1958} y={700} weight={2} />
      <KoiSpot x={2646} y={700} size={30} weight={2} />
      <KoiPathPoint x={252} y={440} phone={[80.0, 10.5]} at={0.4} size={27} />
      <KoiPathPoint x={707} y={290} phone={[50.1, 39.4]} at={0.46} />
      <KoiPathPoint x={1121} y={125} phone={[77.3, 59.3]} at={0.53} />
      <KoiPathPoint x={1596} y={125} phone={[50.1, 84.7]} at={0.56} />
      <KoiPathPoint x={2051} y={340} at={0.5} />
      <KoiPathPoint x={2560} y={740} at={0.5} />
    </div>
  )
}
