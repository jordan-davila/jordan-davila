import type { CSSProperties, ReactNode } from 'react'
import { PaintedArt } from '@/components/page/PaintedArt'
import type { SheetPoint } from '@/components/page/paintings'
import { StaggerTitle } from './Chapter'
import type { Crop } from './crops'
import { KoiPoint } from './KoiPoint'
import { Parallax } from './Parallax'

type Props = {
  far: string
  near: string
  focus: SheetPoint
  sun: SheetPoint
  sunPhone: SheetPoint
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
  lead?: ReactNode
  koi?: { from: [number, number]; to: [number, number]; heading?: number; phone?: [[number, number], [number, number]]; sizePhone?: number; size?: number; tall?: [[number, number], [number, number]]; wide?: [[number, number], [number, number]] }
  children?: ReactNode
}

/** The opening: the painting alone across the top of the screen, then the plate, the title and the lead centred on clean paper under it. */
export function Hero({ far, near, focus, sun, sunPhone, sunAt, farFocus, crop, portrait, koiBehind, centerpiece, night, mark, label, title, sentence, lead, koi = { from: [30, 44], to: [78, 82], heading: 24 }, children }: Props) {
  const phone = koi.phone ?? [[14, -13], [80, 97]]
  const tall = koi.tall ?? [[32, -8], [86, 97]]
  const wide = koi.wide ?? [[24, 34], [90, 96]]
  const feather: [number, number] | undefined = portrait || night ? undefined : [80, crop ? 24 : 0]
  const place = { ...(sunAt ? { '--a-sun-x': `${sunAt[0]}%`, '--a-sun-y': `${sunAt[1]}%` } : null), ...(crop ? { '--a-crop-x': crop.at[0], '--a-crop-share': crop.share } : null) } as CSSProperties
  return (
    <header className={`a-hero${portrait ? ' a-hero--portrait' : ''}`}>
      <div className="a-hero__art" style={place} data-a-sun={sunAt ? 'set' : undefined} data-a-crop={crop ? '' : undefined}>
        <PaintedArt far={far} near={near} focus={focus} farFocus={farFocus} sun={sun} sunPhone={sunPhone} nearFit={portrait ? 'contain' : 'cover'} nearClassName={portrait ? 'a-hero__portrait' : centerpiece ? 'a-hero__centerpiece' : ''} nearOver={koiBehind || centerpiece} feather={feather} nearFeather={!centerpiece}>
          <KoiPoint x={koi.from[0]} y={koi.from[1]} phone={phone[0]} size={koi.size ?? 22} sizePhone={koi.sizePhone ?? 32} heading={koi.heading} headingPhone={2} />
          <KoiPoint x={koi.to[0]} y={koi.to[1]} phone={phone[1]} at={0.46} atPhone={0.36} size={18} />
          <KoiPoint hold x={koi.from[0] - 8} y={koi.from[1] - 5} phone={[phone[0][0] - 14, phone[0][1] - 3]} size={koi.size ?? 22} sizePhone={koi.sizePhone ?? 32} heading={koi.heading} />
          <KoiPoint mid phone={tall[0]} wide={wide[0]} sizePhone={21} headingPhone={2} />
          <KoiPoint mid phone={tall[1]} wide={wide[1]} atPhone={0.36} sizePhone={15} />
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
