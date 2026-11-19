import type { CSSProperties, ReactNode } from 'react'
import { InkPlate } from '@/components/Plate'
import { Inscription } from '@/components/jp/Inscription'
import type { CaptionKey, TitleKey } from '@/components/jp/KanjiTitle'
import { ja } from '@/content/japanese'
import { Dot } from '@/components/ui/Dot'
import { Label } from '@/components/ui/Label'
import { PaintedArt } from './PaintedArt'
import { PAINTED, type PaintedConfig, type PaintedKoiPoint, type PaintedPage } from './paintings'

type Props = { page: PaintedPage | 'project'; art?: PaintedConfig; heading: string; title?: TitleKey; mark?: ReactNode; caption?: CaptionKey; label?: ReactNode; lead?: ReactNode; className?: string; style?: CSSProperties; children?: ReactNode }

const BODY_AT = 0.47

/** The rest spot for the spots mode and the preloader: the middle of the body behind the head of the first path point. */
function holdOf(point: PaintedKoiPoint, phone: boolean): [number, number] {
  const sheet = phone ? point.phone ?? point.sheet : point.sheet
  const size = (phone ? point.sizePhone : point.size) ?? 30
  const heading = (((phone ? point.headingPhone : point.heading) ?? 0) * Math.PI) / 180
  // On phones the cropped sheet is about twice the screen's width, on the sideways canvas it is the screen's width.
  const share = (BODY_AT * size) / 100 / (phone ? 2 : 1)
  return [sheet[0] - Math.cos(heading) * share, sheet[1] - Math.sin(heading) * share * 1.5]
}

/** The opening of About, Work, Audits and each project: a full-screen ink painting in depth, its inscription in the sky and the title on the mist. */
export function PaintedHead({ page, art: given, heading, title, mark, caption, label, lead, className = '', style, children }: Props) {
  const art: PaintedConfig = given ?? PAINTED[page as PaintedPage]
  const first = art.hold ?? art.koi[0]
  const hold = art.hold ? first.sheet : holdOf(first, false)
  const holdPhone = art.hold ? first.phone ?? first.sheet : holdOf(first, true)
  return (
    <header className={`painted painted--${page} ${className}`} style={style}>
      <PaintedArt far={art.far} near={art.near} focus={art.focus} sun={art.sun} sunPhone={art.sunPhone}>
        {art.koi.map((point, i) => (
          <div
            key={i}
            className="painted__point"
            data-koi-path=""
            data-koi-at={point.at}
            data-koi-at-phone={point.atPhone}
            data-koi-size={point.size}
            data-koi-size-phone={point.sizePhone}
            data-koi-heading={point.heading}
            data-koi-heading-phone={point.headingPhone}
            data-phone={point.phone ? '' : undefined}
            aria-hidden="true"
            style={{ '--u': point.sheet[0], '--v': point.sheet[1], '--pu': point.phone?.[0], '--pv': point.phone?.[1] } as CSSProperties}
          />
        ))}
        <div
          className="painted__point painted__hold"
          data-koi-anchor=""
          data-koi-hold=""
          data-koi-size={first.size}
          data-koi-size-phone={first.sizePhone}
          data-koi-heading={first.heading}
          data-phone=""
          aria-hidden="true"
          style={{ '--u': hold[0], '--v': hold[1], '--pu': holdPhone[0], '--pv': holdPhone[1] } as CSSProperties}
        />
      </PaintedArt>
      <div className="painted__inscription" aria-hidden="true">
        {mark ?? (title ? <InkPlate plate={`title-${title}`} className="painted__glyphs" reveal="load" delay={1.5} duration={1.4} /> : null)}
        {caption ? <Inscription plate={`${caption in ja.titles ? 'title' : 'line'}-${caption}`} className="painted__caption" cell={16} reveal="load" delay={2.5} duration={1.1} /> : null}
      </div>
      <div className="painted__text" data-koi-avoid="">
        <Label avoid className="painted__label">
          <Dot />
          {label ?? heading}
        </Label>
        <h1 className="painted__title t-title">{heading}</h1>
        {lead ? <div className="painted__lead t-lead">{lead}</div> : null}
        {children}
      </div>
      <p className="painted__cue label" data-koi-avoid="">
        <span>Scroll</span>
        <svg aria-hidden="true" viewBox="0 0 10 44">
          <path d="M5 0v43M1 38.5l4 4.5 4-4.5" />
        </svg>
      </p>
    </header>
  )
}
