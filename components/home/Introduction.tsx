import { InkPlate } from '@/components/Plate'
import { KanjiNumber } from '@/components/jp/KanjiNumber'
import { KanjiTitle } from '@/components/jp/KanjiTitle'
import { KoiPath } from './KoiPath'
import { KoiSpot } from './KoiSpot'
import { placement } from './placement'
import { Inscription } from '@/components/jp/Inscription'
import { ArrowLink } from '@/components/ui/ArrowLink'
import { Dot } from '@/components/ui/Dot'
import { person } from '@/content/person'
import { highlights } from '@/content/record'

const INTRO = { inscriptionX: 296, inscriptionY: 168, kanjiX: 58, kanjiY: 112, textX: 590, textY: 170, textW: 410, highlightsX: 1084, highlightsY: 170, highlightsW: 320, reedsX: 306, reedsBottom: 0, reedsH: 380 }

// A hyphenated word stays on one line. The text itself keeps its plain hyphens.
const unbroken = (text: string) => text.split(/(\S+-\S+)/).map((part, i) => (i % 2 ? <span key={i} className="intro__whole">{part}</span> : part))

/** Panel two: 自己紹介, the first paragraph of the bio set large, the four highlights and the ways to both offers and /about. */
export function Introduction() {
  return (
    <div className="intro" style={placement(INTRO)}>
      <Inscription className="intro__ja" plate="long-bio1" cell={21} />
      <KanjiTitle className="intro__kanji" title="about" />

      <div className="intro__text" data-koi-avoid="">
        <h2 className="intro__label label">
          <Dot />
          Introduction
        </h2>
        <p className="intro__bio t-lead">{unbroken(person.bio[0])}</p>
        <ul className="intro__more intro__links">
          <li><ArrowLink href="/sites">Sites</ArrowLink></li>
          <li><ArrowLink href="/ai-agents">AI agents</ArrowLink></li>
          <li><ArrowLink href="/about">More about me</ArrowLink></li>
        </ul>
      </div>

      <ol className="intro__highlights" data-koi-avoid="">
        {highlights.map((line, i) => (
          <li key={line} className="intro__highlight">
            <KanjiNumber value={i + 1} />
            <p className="t-body">{line}</p>
          </li>
        ))}
      </ol>

      <KoiSpot x={850} y={745} phone={[24, 77]} size={27} weight={2} />
      <KoiSpot x={1250} y={720} phone={[30, 93]} size={27} weight={2} />
      <KoiPath part="introduction" />
    </div>
  )
}

/** The painting under panel two: reeds at the left. */
export function IntroductionArt() {
  return (
    <div className="intro-art" style={placement(INTRO)}>
      <InkPlate plate="paint-reeds" layer="under" reveal="enter" className="art art--reeds" />
    </div>
  )
}
