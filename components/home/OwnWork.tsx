import { ArrowLink } from '@/components/ui/ArrowLink'
import { Label } from '@/components/ui/Label'
import { ProjectFrame } from './ProjectFrame'
import { KoiPathPoint } from './KoiPathPoint'
import { KoiSpot } from './KoiSpot'
import { placement, type Placement } from './placement'

const OWN = {
  kickerX: 120,
  kickerY: 166,
  lineW: 330,
  allX: 120,
  allY: 400,
  frameHeight: 520,
  frameTextW: 220,
  frameAX: 520,
  frameAY: 250,
  frameBX: 1010,
  frameBY: 320,
  frameCX: 1500,
  frameCY: 240,
} satisfies Placement
const frames = [
  { slug: 'site-audits', className: 'own__frame own__frame--a' },
  { slug: 'thorium-tools', className: 'own__frame own__frame--b' },
  { slug: 'alcohol-commerce-ai-assistant', className: 'own__frame own__frame--c' },
]

/** Panel six: three systems as hung frames, each linked to its project page, and the way to the filtered index. */
export function OwnWork() {
  return (
    <div className="home-panel own" style={placement(OWN)}>
      <div className="own__intro" data-koi-avoid="">
        <Label as="h2" className="own__heading">
          Systems · 2024 – 2026
        </Label>
        <p className="own__line t-lead">Tools I built: an agency&apos;s delivery tools, my own audit system and a shopping assistant for Zacapa Rum.</p>
      </div>
      {frames.map((frame) => (
        <ProjectFrame key={frame.slug} slug={frame.slug} className={frame.className} />
      ))}
      <p className="own__all" data-koi-avoid="">
        <ArrowLink href="/work?filter=systems">All AI and systems work</ArrowLink>
      </p>
      <KoiSpot x={300} y={720} weight={2} />
      <KoiSpot x={1300} y={160} phone={[50, 96]} weight={1} />
      <KoiPathPoint x={420} y={124} phone={[70, 14]} at={0.46} size={26} />
      <KoiPathPoint x={1000} y={170} phone={[30, 45]} at={0.5} />
      <KoiPathPoint x={1760} y={190} phone={[72, 82]} at={0.55} />
    </div>
  )
}
