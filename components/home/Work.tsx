import { InkPlate } from '@/components/Plate'
import { placement } from './placement'
import Link from 'next/link'
import { TallFrame } from '@/components/frame/TallFrame'
import { KanjiNumber } from '@/components/jp/KanjiNumber'
import { KanjiTitle } from '@/components/jp/KanjiTitle'
import { featured } from '@/content/featured'
import { getProject, projects } from '@/content/projects'
import { pad } from '@/lib/format'
import type { CSSProperties } from 'react'

/** The four frames of panel three: where each hangs (vh from the top) and which slice of its recording it shows. */
const WORK = { stampW: 152, headingX: 36, headingY: 96, framesX: 500, frameGap: 64, anchorAX: 690, anchorAY: 540, anchorBX: 1770, anchorBY: 560, anchorRight: 40, anchorCY: 330 }
const frames = [
  { slug: 'zacapa-rum', drop: 166 },
  { slug: 'smirnoff', drop: 222 },
  { slug: 'guinness', drop: 180 },
  { slug: 'donjulio', drop: 228 },
]

/** Panel three: 仕事 and the first four featured projects as tall frames with their text. */
export function Work() {
  return (
    <div className="work" style={placement(WORK)}>
      <div className="work__head">
        <KanjiTitle captionSide="right" captionAlign="end" caption="selectedWork" title="work" />
        <div className="work__title">
          <h2 className="label">Selected work</h2>
          <p className="label stone">
            {pad(featured.length)} of {pad(projects.length)}
          </p>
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
              <div className="work-item__text">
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

      <div
        className="koi-anchor work__anchor work__anchor--a"
        data-koi-anchor=""
        data-koi-size="28"
        aria-hidden="true"
      />
      <div
        className="koi-anchor work__anchor work__anchor--b"
        data-koi-anchor=""
        data-koi-size="28"
        aria-hidden="true"
      />
      <div
        className="koi-anchor work__anchor work__anchor--c"
        data-koi-anchor=""
        data-koi-size="30"
        aria-hidden="true"
      />
    </div>
  )
}
