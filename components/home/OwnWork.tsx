import { ArrowLink } from '@/components/ui/ArrowLink'
import { Label } from '@/components/ui/Label'
import { chapters } from '@/content/projects'
import { ProjectFrame } from './ProjectFrame'
import { KoiPathPoint } from './KoiPathPoint'
import { KoiSpot } from './KoiSpot'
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
} satisfies Placement
const chapter = chapters.find(({ id }) => id === 'own')!

/** Panel five: LAWT's recording, the type-only audits entry and the full work index. */
export function OwnWork() {
  return (
    <div className="home-panel own" style={placement(OWN)}>
      <Label as="h2" avoid className="own__heading">
        {chapter.kicker} · {chapter.years}
      </Label>
      <ProjectFrame slug="lawt" className="own__frame" />
      <ProjectFrame slug="site-audits" className="own__audits" />
      <ArrowLink className="own__all" href="/work">
        All work
      </ArrowLink>
      <KoiSpot x={500} y={762} weight={2} />
      <KoiSpot x={1136} y={792} phone={[50, 96]} weight={1} />
      <KoiPathPoint x={330} y={125} phone={[51.2, 49.2]} at={0.46} size={26} />
      <KoiPathPoint x={886} y={122} phone={[77.3, 88.1]} at={0.5} />
    </div>
  )
}
