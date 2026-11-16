import { ArrowLink } from '@/components/ui/ArrowLink'
import { Label } from '@/components/ui/Label'
import { chapters } from '@/content/projects'
import { ProjectFrame } from './ProjectFrame'
import { placement, type Placement } from './placement'

const OWN = {
  kickerX: 120,
  kickerY: 170,
  frameX: 120,
  frameY: 230,
  frameHeight: 580,
  auditsX: 720,
  auditsY: 230,
  auditsW: 380,
  allX: 935,
  allY: 600,
  anchorX: 520,
  anchorY: 700,
} satisfies Placement
const chapter = chapters.find(({ id }) => id === 'own')!

/** Panel five: LAWT's recording, the type-only audits entry and the full work index. */
export function OwnWork() {
  return (
    <div className="home-panel own" style={placement(OWN)}>
      <Label as="h2" className="own__heading">
        {chapter.kicker} · {chapter.years}
      </Label>
      <ProjectFrame slug="lawt" className="own__frame" />
      <ProjectFrame slug="site-audits" className="own__audits" />
      <ArrowLink className="own__all" href="/work">
        All work
      </ArrowLink>
      <div
        className="koi-anchor home-anchor"
        data-koi-anchor=""
        data-koi-size="28"
        aria-hidden="true"
      />
    </div>
  )
}
