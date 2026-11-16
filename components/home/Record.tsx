import { KanjiTitle } from '@/components/jp/KanjiTitle'
import { ArrowLink } from '@/components/ui/ArrowLink'
import { Label } from '@/components/ui/Label'
import { person } from '@/content/person'
import { experience } from '@/content/record'
import { placement, type Placement } from './placement'

export const RECORD = {
  farX: 260,
  farY: 40,
  farW: 900,
  nearX: 20,
  nearY: 104,
  nearW: 760,
  sunX: 905,
  sunY: 150,
  sunSize: 54,
  kanjiX: 1462,
  kanjiY: 96,
  headingX: 80,
  headingY: 618,
  lineX: 80,
  lineY: 650,
  lineW: 1340,
  columnsX: 80,
  columnsY: 672,
  columnW: 215,
  columnStep: 223,
  resumeX: 1180,
  resumeY: 380,
  anchorX: 1040,
  anchorY: 470,
} satisfies Placement

/** Panel seven: the career record from oldest to newest along one fine rule. */
export function Record() {
  return (
    <div className="home-panel record" style={placement(RECORD)}>
      <Label as="h2" className="home-record__heading">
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
              <div data-home-text="">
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
      <div
        className="koi-anchor home-anchor"
        data-koi-anchor=""
        data-koi-size="28"
        aria-hidden="true"
      />
    </div>
  )
}
