import { InkPlate } from '@/components/Plate'
import { KanjiNumber } from '@/components/jp/KanjiNumber'
import { KanjiTitle } from '@/components/jp/KanjiTitle'
import { ArrowLink } from '@/components/ui/ArrowLink'
import { BookButton } from '@/components/ui/BookButton'
import { Label } from '@/components/ui/Label'
import { KoiPathPoint } from './KoiPathPoint'
import { KoiSpot } from './KoiSpot'
import { placement, type Placement } from './placement'

const STATEMENT = 'I watch how the work is really done, pick the few things worth automating, and build the first one.'
const MARKS = 'Each task is marked: AI does it, AI drafts it and a person approves, or it stays with a person.'
const STEPS = [
  'A first call',
  "A week of your business's real work, recorded",
  'The ranked list',
  'One first build, in your own accounts',
  'The number, before and after',
  'Kept running, and the next one built',
]

type Stone = { y: number; left: number; right: number }
const CHECKS = {
  kanjiX: 56,
  kanjiY: 112,
  textX: 280,
  textY: 170,
  textW: 360,
  asideX: 280,
  asideY: 452,
  asideW: 330,
  leftPadding: 60,
  stonesX: 1006,
  stonesY: 170,
  stonesW: 420,
  stonesH: 630,
  leftX: 686,
  leftEnd: 946,
  rightX: 1486,
  labelW: 260,
  labelOffset: 30,
  numW: 30,
  stones: [
    { y: 1244, left: 129, right: 879 },
    { y: 980, left: 188, right: 788 },
    { y: 728, left: 259, right: 777 },
    { y: 514, left: 327, right: 689 },
    { y: 343, left: 402, right: 718 },
    { y: 183, left: 469, right: 651 },
  ] satisfies Stone[],
  petals: [
    { x: 1000, size: 6, duration: 14, delay: -3 },
    { x: 1052, size: 8, duration: 18, delay: -12 },
    { x: 1104, size: 7, duration: 16, delay: -8 },
    { x: 1158, size: 9, duration: 22, delay: -17 },
    { x: 1212, size: 6, duration: 19, delay: -5 },
    { x: 1266, size: 8, duration: 21, delay: -15 },
    { x: 1320, size: 7, duration: 17, delay: -10 },
  ],
}
const { stones, petals, ...positions } = CHECKS
const map: Placement = positions

/** Panel five: the workflow study, its six steps joined to the measured centres of the painted stones, from the bottom up. */
export function Checks() {
  return (
    <div className="home-panel checks" style={placement(map)}>
      <KanjiTitle className="home-checks__kanji" title="workflows" />
      <div className="home-checks__heading" data-koi-avoid="">
        <Label as="h2">AI Workflows</Label>
        <p className="home-checks__statement t-lead">{STATEMENT}</p>
      </div>
      <ol className="home-checks__list">
        {STEPS.map((step, i) => {
          const stone = stones[i]
          const right = i % 2 === 0
          const edge =
            positions.stonesX + ((right ? stone.right : stone.left) * positions.stonesW) / 1024
          const y = positions.stonesY + (stone.y * positions.stonesH) / 1536
          return (
            <li
              key={step}
              className={`check-label check-label--${right ? 'right' : 'left'}`}
              style={placement({
                y,
                labelOffset: positions.labelOffset,
                edge,
                lineW: right ? positions.rightX - edge : edge - positions.leftEnd,
              })}
            >
              <span className="check-label__rule" aria-hidden="true" />
              <div className="check-label__copy" data-koi-avoid="">
                <KanjiNumber value={i + 1} cell={positions.numW} className="check-label__num" />
                <h3 className="t-lead">{step}</h3>
              </div>
            </li>
          )
        })}
      </ol>
      <div className="home-checks__aside" data-koi-avoid="">
        <p className="home-checks__marks t-body stone">{MARKS}</p>
        <BookButton className="home-checks__book" />
        <ArrowLink className="home-checks__more" href="/workflows">
          How it works
        </ArrowLink>
      </div>
      <KoiSpot x={1760} y={790} phone={[70, 14]} size={26} />
      <KoiPathPoint x={160} y={118} phone={[30, 14]} at={0.45} />
      <KoiPathPoint x={720} y={124} at={0.5} />
      <KoiPathPoint x={1216} y={440} phone={[62, 48]} at={0.52} />
      <KoiPathPoint x={1850} y={330} phone={[30, 88]} at={0.56} />
    </div>
  )
}

/** The six-stone painting and seven slow vermilion petals under panel five. */
export function ChecksArt() {
  return (
    <div className="checks-art" style={placement(map)}>
      <InkPlate plate="paint-stones" layer="over" reveal="enter" backing="shape" className="checks-art__stones" />
      <div className="checks-art__petals" aria-hidden="true">
        {petals.map((petal, i) => (
          <i key={i} className="check-petal" style={placement(petal)} />
        ))}
      </div>
    </div>
  )
}
