import { Inscription } from '@/components/jp/Inscription'
import { InkPlate } from '@/components/Plate'
import { KanjiTitle } from '@/components/jp/KanjiTitle'
import { Label } from '@/components/ui/Label'
import { checks } from '@/content/record'
import { KoiPathPoint } from './KoiPathPoint'
import { KoiSpot } from './KoiSpot'
import { placement, type Placement } from './placement'

type Stone = { y: number; left: number; right: number }
const CHECKS = {
  kanjiX: 56,
  kanjiY: 100,
  leftPadding: 60,
  stonesX: 566,
  stonesY: 170,
  stonesW: 420,
  stonesH: 630,
  leftX: 246,
  leftEnd: 506,
  rightX: 1046,
  labelW: 260,
  labelOffset: 38,
  certX: 1298,
  certY: 384,
  stampX: 1304,
  stampY: 610,
  stampW: 104,
  tickW: 50,
  stones: [
    { y: 1244, left: 129, right: 879 },
    { y: 980, left: 188, right: 788 },
    { y: 728, left: 259, right: 777 },
    { y: 514, left: 327, right: 689 },
    { y: 343, left: 402, right: 718 },
    { y: 183, left: 469, right: 651 },
  ] satisfies Stone[],
  petals: [
    { x: 560, size: 6, duration: 14, delay: -3 },
    { x: 612, size: 8, duration: 18, delay: -12 },
    { x: 664, size: 7, duration: 16, delay: -8 },
    { x: 718, size: 9, duration: 22, delay: -17 },
    { x: 772, size: 6, duration: 19, delay: -5 },
    { x: 826, size: 8, duration: 21, delay: -15 },
    { x: 880, size: 7, duration: 17, delay: -10 },
  ],
}
const { stones, petals, ...positions } = CHECKS
const map: Placement = positions

/** Panel six: six checks joined to the measured centres of the painted stones. */
export function Checks() {
  return (
    <div className="home-panel checks" style={placement(map)}>
      <div className="home-checks__heading">
        <Label as="h2" avoid>What I check</Label>
        <KanjiTitle title="checks" />
      </div>
      <ol className="home-checks__list">
        {checks.map((check, i) => {
          const stone = stones[i]
          const right = i % 2 === 0
          const edge =
            positions.stonesX + ((right ? stone.right : stone.left) * positions.stonesW) / 1024
          const y = positions.stonesY + (stone.y * positions.stonesH) / 1536
          return (
            <li
              key={check.id}
              className={`check-label check-label--${right ? 'right' : 'left'}`}
              style={placement({
                y,
                labelOffset: i === 5 ? 60 : positions.labelOffset,
                edge,
                lineW: right ? positions.rightX - edge : edge - positions.leftEnd,
              })}
            >
              <span className="check-label__rule" aria-hidden="true" />
              <div className="check-label__copy" data-koi-avoid="">
                <span className="check-label__id"><InkPlate plate={`mark-tick-${i % 3 + 1}`} tone="vermilion" className="check-label__tick" /><Label soft>{check.id}</Label></span>
                <h3 className="t-lead">{check.area}</h3>
                <p className="t-body stone">{check.means}</p>
              </div>
            </li>
          )
        })}
      </ol>
      <div className="home-checks__cert" aria-hidden="true">
        {checks.map((check) => (
          <Inscription key={check.id} plate={`check-${check.id}`} cell={18} />
        ))}
      </div>
      <InkPlate plate="stamp-inspected" rotate={5} tone="vermilion" className="home-checks__stamp" />
      <KoiSpot x={776} y={108} phone={[36, 14]} size={26} />
      <KoiPathPoint x={35} y={150} phone={[40.0, 18.9]} at={0.5} />
      <KoiPathPoint x={601} y={140} phone={[80.0, 51.9]} at={0.5} />
      <KoiPathPoint x={1025} y={150} phone={[58.7, 86.7]} at={0.55} />
      <KoiPathPoint x={1329} y={230} at={0.58} />
    </div>
  )
}

/** The six-stone painting and seven slow vermilion petals under panel six. */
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
