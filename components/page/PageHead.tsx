import type { ReactNode } from 'react'
import { KanjiTitle, type CaptionKey, type TitleKey } from '@/components/jp/KanjiTitle'
import { KanjiNumber } from '@/components/jp/KanjiNumber'
import { TallFrame } from '@/components/frame/TallFrame'
import { Dot } from '@/components/ui/Dot'
import { Label } from '@/components/ui/Label'

type Props = { heading: string; title?: TitleKey; number?: number; painting?: string; label?: ReactNode; caption?: CaptionKey; lead?: ReactNode; children?: ReactNode }

/** An English page heading paired with a title plate or giant project number. */
export function PageHead({ heading, title, number, painting, label, caption, lead, children }: Props) {
  return <header className={`page-opening grid-12${painting ? ' page-opening--painting' : ''}`}>
    <Label className="page-opening__label"><Dot />{label ?? heading}</Label>
    {title ? <KanjiTitle title={title} className="page-opening__kanji" caption={caption} /> : number ? <KanjiNumber value={number} className="page-opening__number" /> : null}
    {painting ? <TallFrame slug={painting} className="page-opening__painting" /> : null}
    <div className="page-opening__text"><h1 className={heading.length > 40 ? 't-standfirst' : 't-title'}>{heading}</h1>{lead ? <div className="page-opening__lead t-lead">{lead}</div> : null}{children}</div>
    <div className="page-opening__anchor" data-koi-anchor="" data-koi-size="26" aria-hidden="true" />
  </header>
}
