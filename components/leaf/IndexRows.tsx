import Link from 'next/link'
import type { ReactNode } from 'react'
import { InkPlate } from '@/components/Plate'
import { PLATES, plateUrl } from '@/lib/ink/manifest'
import { IndexPreview } from './IndexPreview'
import { Rule } from './Rule'

/** L4: full-width rows on hairlines. The hovered or focused row keeps full ink and the others dim. */
export function IndexRows({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={['index-rows', className].filter(Boolean).join(' ')} data-index-rows="">
      <ol className="index-rows__list" role="list">{children}</ol>
      <Rule />
      <IndexPreview />
    </div>
  )
}

type RowProps = { when: string; name: string; meta?: ReactNode; place?: ReactNode; href?: string; preview?: string; number?: number; thumb?: boolean; heading?: 'h2' | 'h3'; children?: ReactNode }

/** One record row: date, name at name size, role, place. With `href` the name is the link and a cover makes the whole row clickable. `preview` is a plate id shown beside the pointer; `number` adds the brushed number plate; `thumb` shows the plate inline on phones; `heading` sets the level of the name. */
export function IndexRow({ when, name, meta, place, href, preview, number, thumb, heading: Name = 'h3', children }: RowProps) {
  const src = preview ? plateUrl(PLATES[preview]?.ink) : undefined
  const cells = (
    <>
      {number ? <span className="index-row__number"><InkPlate plate={`num-${number}`} layer="over" reveal="enter" window={[0.98, 0.72]} /></span> : null}
      <p className="index-row__when label" data-koi-avoid=""><span className="lines__line"><span className="lines__inner">{when}</span></span></p>
      <Name className="index-row__name" data-koi-avoid=""><span className="lines__line"><span className="lines__inner">{href ? <Link className="index-row__ink index-row__link" href={href}>{name}</Link> : <span className="index-row__ink">{name}</span>}</span></span></Name>
      {meta ? <p className="index-row__meta" data-koi-avoid=""><span className="lines__line"><span className="lines__inner">{meta}</span></span></p> : null}
      {place ? <p className="index-row__place label" data-koi-avoid=""><span className="lines__line"><span className="lines__inner">{place}</span></span></p> : null}
      {children}
      {/* eslint-disable-next-line @next/next/no-img-element -- the phone thumbnail of a plate: decorative, lazy, sized by its box */}
      {thumb && src ? <span className="index-row__thumb" aria-hidden="true"><img src={src} alt="" loading="lazy" decoding="async" draggable={false} /></span> : null}
    </>
  )
  return (
    <li className="index-row" data-index-row="" data-preview={src}>
      <Rule />
      <div className="index-row__cells">{cells}</div>
      {href ? <Link className="index-row__cover" href={href} tabIndex={-1} aria-hidden="true" /> : null}
    </li>
  )
}
