import { InkPlate } from '@/components/Plate'
import { KanjiTitle } from '@/components/jp/KanjiTitle'
import { Label } from '@/components/ui/Label'
import { chapters } from '@/content/projects'
import { KoiPathPoint } from './KoiPathPoint'
import { KoiSpot } from './KoiSpot'
import { NightFront } from './NightFront'
import { NightProbe } from './NightProbe'
import { ProjectFrame } from './ProjectFrame'
import { placement, type Placement } from './placement'

const NIGHT = {
  kanjiX: 92,
  kanjiY: 118,
  kanjiSize: 318,
  milkyX: 1652,
  milkyY: 196,
  milkySize: 124,
  frameBTextW: 180,
  kickerX: 486,
  kickerY: 166,
  lineX: 486,
  lineY: 202,
  lineW: 420,
  frameAX: 486,
  frameAY: 330,
  frameBX: 1036,
  frameBY: 250,
  frameHeight: 480,
  nightX: 40,
  nightW: 1792,
  nightH: 900,
  toneInset: 170,
  starsX: 481,
  starsY: 40,
  starsW: 1229,
  starsTurn: -71.3,
} satisfies Placement
const chapter = chapters.find(({ id }) => id === 'galaxy')!

/** Panel four: the two Galaxy frames in the ink flood. */
export function Night() {
  return (
    <div className="home-panel night ink-on-night" data-tone="night" style={placement(NIGHT)}>
      <div className="night__heading" data-koi-avoid="">
        <Label as="h2">
          {chapter.title} · {chapter.years}
        </Label>
      </div>
      {chapter.line ? (
        <p className="night__line t-lead" data-koi-avoid="">
          {chapter.line}
        </p>
      ) : null}
      <KanjiTitle className="night__kanji" title="galaxy" />
      <KanjiTitle className="night__milky" title="milkyWay" />
      <ProjectFrame slug="galaxy-asset-management" className="night__frame-a" backing />
      <ProjectFrame slug="galaxy-gravity" className="night__frame-b" backing />
      <KoiSpot x={290} y={808} size={30} weight={2} />
      <KoiSpot x={1150} y={118} phone={[40, 95]} size={30} weight={2} />
      <KoiSpot x={1566} y={772} size={30} weight={1} />
      <KoiPathPoint x={60} y={760} phone={[80.0, 10.9]} at={0.5} size={28} />
      <KoiPathPoint x={373} y={800} phone={[51.2, 59.2]} at={0.42} />
      <KoiPathPoint x={889} y={470} phone={[80.0, 95.3]} at={0.5} />
      <KoiPathPoint x={1293} y={125} at={0.55} />
      <KoiPathPoint x={1748} y={125} at={0.58} />
    </div>
  )
}

/** The measured ink edges, solid centre, stars and koi's tone region under panel four. */
export function NightArt() {
  return (
    <div className="night-art ink-on-night" style={placement(NIGHT)}>
      <InkPlate plate="ground-night" night layer="under" reveal="enter" window={[1.15, 0.72]} fit="cover" focus={[0, 0.5]} className="night-art__ground night-art__wide" />
      <InkPlate plate="ground-night" night layer="under" reveal="enter" window={[1.15, 0.78]} fit="cover" rotate={90} className="night-art__ground night-art__tall" />
      <InkPlate plate="tex-stars" layer="under" reveal="enter" rotate={NIGHT.starsTurn} className="night-art__stars night-art__wide" />
      <InkPlate plate="tex-stars" layer="under" reveal="enter" tone="soft" className="night-art__stars night-art__tall" />
      <NightFront inset={NIGHT.toneInset} />
      <NightProbe />
    </div>
  )
}
