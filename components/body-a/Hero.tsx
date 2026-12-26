import type { CSSProperties, ReactNode } from 'react'
import { InkPlate } from '@/components/Plate'
import { PaintedArt } from '@/components/page/PaintedArt'
import type { SheetPoint } from '@/components/page/paintings'
import { StaggerTitle } from './Chapter'
import type { Crop } from './crops'
import { KoiPoint } from './KoiPoint'
import { Parallax } from './Parallax'
import { stagger } from './text'

type Props = {
  far: string
  near: string
  focus: SheetPoint
  sun?: SheetPoint
  sunPhone?: SheetPoint
  sunAt?: [number, number]
  farFocus?: SheetPoint
  crop?: Crop
  portrait?: boolean
  koiBehind?: boolean
  centerpiece?: boolean
  night?: boolean
  mark?: ReactNode
  label?: ReactNode
  title: string
  sentence?: boolean
  lines?: { mark?: number; title?: number; lead?: number }
  acts?: 'row' | 'button'
  lead?: ReactNode
  koi?: { from: [number, number]; to: [number, number]; heading?: number; phone?: [[number, number], [number, number]]; sizePhone?: number; size?: number; tall?: [[number, number], [number, number]]; wide?: [[number, number], [number, number]] }
  children?: ReactNode
}

/** The opening: the painting alone across the top of the screen, then the plate, the title and the lead centred on clean paper under it. `lines` counts the mark's glyphs and the wrapped lines of the title and the lead on desktops, so the painting takes exactly what they leave of the first screen; `acts` says whether a row of links or the large button stands under them. */
export function Hero({ far, near, focus, sun, sunPhone, sunAt, farFocus, crop, portrait, koiBehind, centerpiece, night, mark, label, title, sentence, lines = {}, acts, lead, koi = { from: [30, 44], to: [78, 82], heading: 24 }, children }: Props) {
  const phone = koi.phone ?? [[1, -11], [80, 97]]
  const tall = koi.tall ?? [[26, 24], [86, 97]]
  const wide = koi.wide ?? [[24, 34], [90, 96]]
  const feather: [number, number] = night ? [100, 80] : [80, portrait ? 70 : crop ? 24 : 0]
  const place = { ...(sunAt ? { '--a-sun-x': `${sunAt[0]}%`, '--a-sun-y': `${sunAt[1]}%` } : null), ...(crop ? { '--a-crop-x': crop.at[0], '--a-crop-share': crop.share, '--a-crop-phone-x': crop.phone?.x, '--a-crop-phone-share': crop.phone?.share, '--a-crop-drop': crop.phone?.drop } : null) } as CSSProperties
  const words = sentence ? [] : stagger(title)
  const count = { '--a-mark-glyphs': lines.mark, '--a-title-lines': lines.title ?? (sentence ? undefined : words.length), '--a-lead-lines': lines.lead ?? (lead ? undefined : 0) } as CSSProperties
  return (
    <header className={`a-hero${portrait ? ' a-hero--portrait' : ''}`} style={count} data-label={label ? '' : undefined} data-acts={acts} data-title={sentence ? 'sentence' : words.some((line) => line.length > 9) ? 'long' : undefined}>
      {night ? <InkPlate plate="tex-stars" layer="under" reveal="load" duration={2.4} fit="cover" feather={[100, 140]} className="night-page__stars" style={{ aspectRatio: 'auto' }} /> : null}
      <div className="a-hero__art" style={place} data-a-sun={sunAt ? 'set' : undefined} data-a-crop={crop ? '' : undefined}>
        <PaintedArt far={far} near={near} focus={focus} farFocus={farFocus} sun={sun} sunPhone={sunPhone} nearFit={portrait ? 'contain' : 'cover'} nearClassName={portrait ? 'a-hero__portrait' : centerpiece ? 'a-hero__centerpiece' : ''} nearOver={koiBehind || centerpiece} feather={feather} nearFeather={!centerpiece && !portrait}>
          <KoiPoint x={koi.from[0]} y={koi.from[1]} phone={phone[0]} size={koi.size ?? 22} sizePhone={koi.sizePhone ?? 32} heading={koi.heading} headingPhone={2} />
          <KoiPoint x={koi.to[0]} y={koi.to[1]} phone={phone[1]} at={0.16} atPhone={0.2} size={18} />
          <KoiPoint hold x={koi.from[0] - 8} y={koi.from[1] - 5} phone={[phone[0][0] - 14, phone[0][1] - 3]} size={koi.size ?? 22} sizePhone={koi.sizePhone ?? 32} heading={koi.heading} />
          <KoiPoint mid phone={tall[0]} wide={wide[0]} sizePhone={21} headingPhone={2} />
          <KoiPoint mid phone={tall[1]} wide={wide[1]} atPhone={0.2} sizePhone={15} />
          <KoiPoint mid hold phone={[tall[0][0] - 12, tall[0][1] - 2]} wide={[wide[0][0] - 10, wide[0][1] - 3]} sizePhone={21} />
        </PaintedArt>
        <Parallax />
      </div>
      <div className="a-hero__text">
        {mark ? <div className="a-hero__plate" aria-hidden="true">{mark}</div> : null}
        {label ? <p className="a-hero__label">{label}</p> : null}
        {sentence ? <h1 className="a-hero__sentence">{title}</h1> : <StaggerTitle as="h1" title={title} className="a-title--hero" />}
        {lead ? <div className="a-hero__lead">{lead}</div> : null}
        {children}
      </div>
    </header>
  )
}
