import type { CSSProperties, ReactNode } from 'react'
import { InkPlate } from '@/components/Plate'
import { PaintedArt } from '@/components/page/PaintedArt'
import type { SheetPoint } from '@/components/page/paintings'
import { Dot } from '@/components/ui/Dot'
import { Seal } from '@/components/ui/Seal'
import { FolioMotion } from './FolioMotion'

/** The margin lane the koi keeps on desktop, as a share of the page width. */
export const LANE = 94.6

type PointProps = { x?: number; y?: number; phone?: [number, number]; at?: number; atPhone?: number; size?: number; sizePhone?: number; heading?: number; headingPhone?: number; hold?: boolean }

/** A koi path point (or the opening rest spot with `hold`) in percentages of the nearest positioned box. */
export function KoiPoint({ x, y, phone, at, atPhone, size, sizePhone, heading, headingPhone, hold }: PointProps) {
  return (
    <div
      className="c-koi"
      data-koi-path={hold ? undefined : ''}
      data-koi-anchor={hold ? '' : undefined}
      data-koi-hold={hold ? '' : undefined}
      data-koi-at={at}
      data-koi-at-phone={atPhone}
      data-koi-size={size}
      data-koi-size-phone={sizePhone}
      data-koi-heading={heading}
      data-koi-heading-phone={headingPhone}
      data-desktop={x !== undefined && y !== undefined ? '' : undefined}
      data-phone={phone ? '' : undefined}
      aria-hidden="true"
      style={{ '--x': x, '--y': y, '--px': phone?.[0], '--py': phone?.[1] } as CSSProperties}
    />
  )
}

/** One desktop path point in the right margin lane, so the koi passes a section beside its copy. */
export function Lane({ y = 50 }: { y?: number }) {
  return <KoiPoint x={LANE} y={y} size={10} />
}

/** The page wrapper of body version C: the scope class, the night tone and the entrance observer. */
export function FolioPage({ children, night = false, className = '', tier }: { children: ReactNode; night?: boolean; className?: string; tier?: string }) {
  return (
    <article data-tier={tier} className={`body-c ${className}${night ? ' project--night ink-on-night' : ''}`} data-tone={night ? 'night' : undefined}>
      <FolioMotion />
      {children}
    </article>
  )
}

/** The art of a banner: plate ids, the crop's focal point and the sun. */
export type BannerArt = { far: string; near: string; focus: SheetPoint; sun: SheetPoint; sunPhone: SheetPoint; portrait?: boolean; koi?: [number, number] }

type HeroProps = { art: BannerArt; title: string; kicker?: ReactNode; mark?: ReactNode; lead: ReactNode; aside?: ReactNode; cue?: boolean }

/** The opening: the painting as a wide banner with nothing on it, then the title very large on paper with the lead and facts in a row. */
export function Hero({ art, title, kicker, mark, lead, aside, cue = true }: HeroProps) {
  const [kx, ky] = art.koi ?? (art.portrait ? [38, 47] : [48, 47])
  const size = title.length > 40 ? 'sentence' : title.length > 11 ? 'long' : title.length > 6 ? 'short' : 'word'
  return (
    <header className={`c-hero c-hero--${size}`}>
      <div className={`c-banner${art.portrait ? ' c-banner--portrait' : ''}`}>
        <PaintedArt far={art.far} near={art.near} focus={art.focus} sun={art.sun} sunPhone={art.sunPhone} nearClassName={art.portrait ? 'c-portrait' : ''}>
          <KoiPoint hold x={kx - 8} y={ky - 1} phone={[40, 44]} size={17} sizePhone={36} heading={8} />
          <KoiPoint x={kx} y={ky} phone={[57, 46]} size={17} sizePhone={36} heading={8} />
          <KoiPoint x={80} y={72} phone={[74, 62]} at={0.34} atPhone={0.3} size={13} />
        </PaintedArt>
      </div>
      <div className="c-hero__head">
        {kicker || mark ? (
          <div className="c-hero__kicker">
            {kicker ? <p className="c-small c-hero__label"><Dot />{kicker}</p> : <span />}
            {mark ? <span className="c-hero__mark" aria-hidden="true">{mark}</span> : null}
          </div>
        ) : null}
        <h1 className="c-hero__title" data-rise="">{title}</h1>
        <div className="c-hero__row" data-rise="">
          <div className="c-hero__lead">{lead}</div>
          {aside || cue ? (
            <div className="c-hero__aside">
              {aside}
              {cue ? (
                <p className="c-small c-cue">
                  <span>Scroll</span>
                  <svg aria-hidden="true" viewBox="0 0 10 44"><path d="M5 0v43M1 38.5l4 4.5 4-4.5" /></svg>
                </p>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
      <Lane y={78} />
    </header>
  )
}

/** The mark between sections: one small seal and a thin rule. */
export function Break() {
  return (
    <div className="c-break" aria-hidden="true" data-rise="">
      <Seal className="c-break__seal" />
      <span className="c-break__rule" />
    </div>
  )
}

type SectionProps = { id?: string; title?: string; number?: number; children: ReactNode; className?: string; rule?: boolean }

/** One section of the feature: the break, the heading in the display face with its number plate, then the content. */
export function Section({ id, title, number, children, className = '', rule = true }: SectionProps) {
  return (
    <section className={`c-sec ${className}`} aria-labelledby={title ? id : undefined}>
      {rule ? <Break /> : null}
      {title ? (
        <header className="c-sec__head" data-rise="">
          <h2 id={id} className="c-h2">{title}</h2>
          {number ? <InkPlate plate={`num-${number}`} className="c-sec__num" layer="over" reveal="enter" window={[0.98, 0.8]} /> : null}
        </header>
      ) : null}
      {children}
      <Lane />
    </section>
  )
}

/** A pull statement in the display face. Longer text steps down a size. */
export function Pull({ children, as: Tag = 'p', id, className = '' }: { children: string; as?: 'p' | 'h2'; id?: string; className?: string }) {
  return <Tag id={id} className={`c-pull${children.length > 130 ? ' c-pull--long' : ''} ${className}`} data-rise="">{children}</Tag>
}

/** Running copy: one measure, or two columns when the text is long. */
export function Copy({ children, className = '' }: { children: string; className?: string }) {
  return <div className={`c-copy${children.length > 300 ? ' c-copy--two' : ''} ${className}`} data-rise=""><p>{children}</p></div>
}

/** A statement sized by its length: a pull statement when short, running copy when long. */
export function Statement({ children }: { children: string }) {
  return children.length > 210 ? <Copy>{children}</Copy> : <Pull>{children}</Pull>
}

/** Facts as numbered sidenotes in the margin. */
export function Sidenotes({ facts, label }: { facts: (readonly [string, ReactNode])[]; label?: string }) {
  return (
    <dl className="c-notes" aria-label={label} data-rise="">
      {facts.map(([name, value]) => (
        <div key={name} className="c-note">
          <dt className="c-small">{name}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}

/** Media set as a framed plate with its caption under it. */
export function PlateFigure({ ratio, children, caption, className = '' }: { ratio: string; children: ReactNode; caption?: ReactNode; className?: string }) {
  return (
    <figure className={`c-plate ${className}`} data-rise="">
      <div className="c-plate__frame"><div className="c-plate__media" style={{ aspectRatio: ratio }}>{children}</div></div>
      {caption ? <figcaption className="c-plate__caption">{caption}</figcaption> : null}
    </figure>
  )
}
