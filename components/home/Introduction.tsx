import { InkPlate } from '@/components/Plate'
import { KanjiNumber } from '@/components/jp/KanjiNumber'
import { KanjiTitle } from '@/components/jp/KanjiTitle'
import { placement } from './placement'
import { Inscription } from '@/components/jp/Inscription'
import { ArrowLink } from '@/components/ui/ArrowLink'
import { Dot } from '@/components/ui/Dot'
import { person } from '@/content/person'
import { highlights } from '@/content/record'

const INTRO = { inscriptionX: 296, inscriptionY: 168, kanjiX: 58, kanjiY: 112, textX: 590, textY: 170, textW: 410, highlightsX: 1084, highlightsY: 170, highlightsW: 320, anchorX: 900, anchorY: 630, anchorW: 300, anchorH: 150, catRight: 40, catBottom: 74, catH: 410, reedsX: 336, reedsBottom: 78, reedsH: 250 }

/** Panel two: 自己紹介, the first paragraph of the bio set large, the four highlights and the way to /about. */
export function Introduction() {
  return (
    <div className="intro" style={placement(INTRO)}>
      <Inscription className="intro__ja" plate="long-bio1" cell={21} />
      <KanjiTitle className="intro__kanji" title="about" />

      <div className="intro__text">
        <h2 className="intro__label label">
          <Dot />
          Introduction
        </h2>
        <p className="intro__bio t-lead">{person.bio[0]}</p>
        <ArrowLink href="/about" className="intro__more">
          More about me
        </ArrowLink>
      </div>

      <ol className="intro__highlights">
        {highlights.map((line, i) => (
          <li key={line} className="intro__highlight">
            <KanjiNumber value={i + 1} />
            <p className="t-body">{line}</p>
          </li>
        ))}
      </ol>

      <div className="koi-anchor intro__anchor" data-koi-anchor="" data-koi-size="27" data-koi-loiter="10" aria-hidden="true" />
    </div>
  )
}

/** The paintings under panel two: the cat at the right edge watching the water, reeds at the left. */
export function IntroductionArt() {
  return (
    <div className="intro-art" style={placement(INTRO)}>
      <InkPlate plate="paint-reeds" layer="under" reveal="enter" className="art art--reeds" />
      <InkPlate plate="paint-cat" layer="under" reveal="enter" className="art art--cat" />
    </div>
  )
}
