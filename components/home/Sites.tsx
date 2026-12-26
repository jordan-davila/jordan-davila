import { KanjiNumber } from '@/components/jp/KanjiNumber'
import { KanjiTitle } from '@/components/jp/KanjiTitle'
import { ArrowLink } from '@/components/ui/ArrowLink'
import { BookButton } from '@/components/ui/BookButton'
import { Label } from '@/components/ui/Label'
import { KoiPath } from './KoiPath'
import { placement, type Placement } from './placement'

const STATEMENT = 'I check the site you have, fix what’s worth fixing or build a new one, and test it before launch.'
const FREE = 'The first check of your site is free.'
const CHECKED = [
  'Search and AI answers',
  'Speed on a phone',
  'Accessibility',
  'Privacy and consent',
  'Your trade’s legal details',
]

export const SITES = {
  kanjiX: 56,
  kanjiY: 104,
  textX: 240,
  textY: 170,
  textW: 336,
  asideX: 240,
  asideY: 452,
  asideW: 330,
  rowsX: 624,
  rowsY: 300,
  rowsW: 376,
  rowH: 62,
  numW: 26,
  heronX: 392,
  heronY: 58,
  heronW: 1360,
  heronH: 907,
  farX: 740,
  farY: 287,
  farW: 960,
  farH: 640,
} satisfies Placement

/** Panel five: the Sites offer, its five checks in rows under the heron's eye, and the free first check. */
export function Sites() {
  return (
    <div className="home-panel sites" style={placement(SITES)}>
      <KanjiTitle className="home-sites__kanji" title="websites" />
      <div className="home-sites__heading" data-koi-avoid="">
        <Label as="h2">Sites</Label>
        <p className="home-sites__statement t-lead">{STATEMENT}</p>
      </div>
      <ol className="home-sites__list">
        {CHECKED.map((name, i) => (
          <li key={name} className="home-sites__row" data-koi-avoid="">
            <KanjiNumber value={i + 1} cell={SITES.numW} />
            <h3 className="t-lead">{name}</h3>
          </li>
        ))}
      </ol>
      <div className="home-sites__aside" data-koi-avoid="">
        <p className="home-sites__free t-body">{FREE}</p>
        <BookButton className="home-sites__book" />
        <ArrowLink className="home-sites__more" href="/sites">
          How it works
        </ArrowLink>
      </div>
      <KoiPath part="sites" />
    </div>
  )
}
