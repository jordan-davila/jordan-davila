import type { ReactNode } from 'react'
import { InkPlate } from '@/components/Plate'
import { PaintedArt } from '@/components/page/PaintedArt'
import type { SheetPoint } from '@/components/page/paintings'
import { Dot } from '@/components/ui/Dot'
import { KoiPoint } from './KoiPoint'

/** The painting of a hero and where the koi rests on it, in % of the painting's box (desktop, then phone). */
export type HeroArt = { far: string; near: string; focus: SheetPoint; sun: SheetPoint; sunPhone: SheetPoint; nearFit?: 'cover' | 'contain'; koi: [number, number]; koiPhone: [number, number]; heading?: number }

/** The koi's lane in % of the painting's box on desktop (the painting is the right 58% of the page). */
const LANE_IN_ART = 83.6

type Props = { title: string; scale?: 'word' | 'name' | 'long' | 'sentence'; kicker?: ReactNode; mark?: string; lead?: ReactNode; art: HeroArt; night?: boolean; children?: ReactNode }

/** The split opening: title, lead and facts on clean paper at the left, the painting alone at the right. */
export function Hero({ title, scale = 'word', kicker, mark, lead, art, night, children }: Props) {
  const heading = art.heading ?? 100
  return (
    <header className={`b-hero b-hero--${scale}`}>
      <div className="b-hero__head">
        {mark ? <InkPlate plate={mark} className="b-hero__mark" reveal="load" delay={0.9} duration={1.2} /> : null}
        {kicker ? <p className="b-hero__kicker label"><Dot />{kicker}</p> : null}
        <h1 className="b-hero__title">{title}</h1>
      </div>
      <div className="b-hero__body">
        {lead ? <div className="b-hero__lead">{lead}</div> : null}
        {children}
        <p className="b-hero__cue label">
          <span>Scroll</span>
          <svg aria-hidden="true" viewBox="0 0 10 44"><path d="M5 0v43M1 38.5l4 4.5 4-4.5" /></svg>
        </p>
      </div>
      <div className="b-hero__art">
        {night ? <InkPlate plate="tex-stars" layer="under" reveal="load" delay={0.9} duration={2.4} fit="cover" className="b-hero__stars" style={{ aspectRatio: 'auto' }} /> : null}
        <PaintedArt far={art.far} near={art.near} nearFit={art.nearFit} focus={art.focus} sun={art.sun} sunPhone={art.sunPhone}>
          <KoiPoint x={art.koi[0]} y={art.koi[1]} phone={art.koiPhone} size={19} sizePhone={34} heading={heading} headingPhone={heading} />
          <KoiPoint x={(art.koi[0] + LANE_IN_ART) / 2 + (LANE_IN_ART - art.koi[0]) * 0.12} y={(art.koi[1] + 97) / 2} at={0.46} size={15} />
          <KoiPoint x={LANE_IN_ART} y={97} phone={[art.koiPhone[0] + 6, Math.min(art.koiPhone[1] + 22, 86)]} at={0.42} atPhone={0.3} size={12} />
          <KoiPoint hold x={art.koi[0]} y={art.koi[1]} phone={art.koiPhone} size={19} sizePhone={34} heading={heading} headingPhone={heading} />
        </PaintedArt>
      </div>
    </header>
  )
}

/** The facts of a hero as a definition list on hairlines. */
export function HeroFacts({ facts }: { facts: [string, ReactNode][] }) {
  return (
    <dl className="b-facts">
      {facts.map(([label, value]) => (
        <div key={label} className="b-facts__row">
          <dt className="b-facts__label">{label}</dt>
          <dd className="b-facts__value">{value}</dd>
        </div>
      ))}
    </dl>
  )
}
