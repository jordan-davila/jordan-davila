import { KanjiTitle } from '@/components/jp/KanjiTitle'
import { ArrowLink } from '@/components/ui/ArrowLink'
import { Label } from '@/components/ui/Label'
import { person } from '@/content/person'
import { experience } from '@/content/record'
import { KoiPathPoint } from './KoiPathPoint'
import { KoiSpot } from './KoiSpot'
import { placement, type Placement } from './placement'

export const RECORD = {
  farX: 620,
  farY: 40,
  farW: 900,
  nearX: -11,
  nearY: 52,
  nearW: 1151,
  sunX: 1265,
  sunY: 150,
  sunSize: 54,
  kanjiX: 1822,
  kanjiY: 96,
  headingX: 440,
  headingY: 618,
  lineX: 440,
  lineY: 650,
  lineW: 1340,
  columnsX: 440,
  columnsY: 672,
  columnW: 215,
  columnStep: 223,
  resumeX: 1540,
  resumeY: 380,
} satisfies Placement

/** Panel seven: the career record from oldest to newest along one fine rule. */
export function Record() {
  return (
    <div className="home-panel record" style={placement(RECORD)}>
      <Label as="h2" avoid className="home-record__heading">
        Record
      </Label>
      <KanjiTitle className="home-record__kanji" title="record" />
      <div className="home-record__line" aria-hidden="true" />
      <ol className="home-record__list">
        {[...experience]
          .reverse()
          .sort((a, b) => Number(a.when.match(/\d{4}/)?.[0]) - Number(b.when.match(/\d{4}/)?.[0]))
          .map((item, i) => (
            <li
              key={`${item.where}-${item.when}`}
              className="home-record__item"
              style={placement({ columnX: RECORD.columnsX + i * RECORD.columnStep })}
            >
              <span
                className={`home-record__tick${i === experience.length - 1 ? ' home-record__tick--latest' : ''}`}
                aria-hidden="true"
              />
              <div data-koi-avoid="">
                <Label soft>{item.when}</Label>
                <h3 className="t-lead">{item.where}</h3>
                <p className="t-body stone">{item.role}</p>
                <p className="t-body stone">{item.place}</p>
              </div>
            </li>
          ))}
      </ol>
      <ArrowLink
        className="home-record__resume"
        href={person.resume}
        direction="down"
      >
        Résumé
      </ArrowLink>
      <KoiSpot x={1180} y={270} phone={[40, 11]} weight={2} />
      <KoiSpot x={1696} y={196} weight={1} />
      <KoiPathPoint x={564} y={205} phone={[40.0, 16.7]} at={0.548} size={28} />
      <KoiPathPoint x={1119} y={290} phone={[80.0, 50.6]} at={0.477} />
      <KoiPathPoint x={1500} y={168} phone={[61.3, 81.5]} at={0.496} />
      <KoiPathPoint x={1968} y={200} phone={[54.7, 98.1]} at={0.582} />
    </div>
  )
}
