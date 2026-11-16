import type { ReactNode } from 'react'
import { KanjiTitle, type CaptionKey, type TitleKey } from '@/components/jp/KanjiTitle'
import { Inscription } from '@/components/jp/Inscription'
import { ja } from '@/content/japanese'
import { KanjiNumber } from '@/components/jp/KanjiNumber'
import { TallFrame } from '@/components/frame/TallFrame'
import { InkPlate } from '@/components/Plate'
import { Dot } from '@/components/ui/Dot'
import { Label } from '@/components/ui/Label'

type Props = { heading: string; title?: TitleKey; number?: number; painting?: string; label?: ReactNode; caption?: CaptionKey; lead?: ReactNode; children?: ReactNode }

/** A full-screen arrival with one held koi and a hanging project painting or title inscription. */
export function PageHead({ heading, title, number, painting, label, caption, lead, children }: Props) {
  return <header className={`page-opening grid-12${painting ? ' page-opening--painting' : ''}${heading.length > 40 ? ' page-opening--sentence' : ''}`}>
    {!painting ? <><InkPlate plate="tex-wash-a" className="page-opening__wash" layer="under" reveal="load" /><InkPlate plate="tex-splatter-a" className="page-opening__splatter" layer="under" reveal="load" /></> : null}
    {title ? <div className="page-opening__inscription"><KanjiTitle title={title} className="page-opening__kanji" reveal="load" />{caption ? <div className="page-opening__signature"><Inscription plate={`${caption in ja.titles ? 'title' : 'line'}-${caption}`} cell={13} reveal="load" /><InkPlate plate="stamp-seal" tone="vermilion" className="page-opening__seal" reveal="load" delay={1.4} /></div> : null}</div> : number ? <KanjiNumber value={number} className="page-opening__number" /> : null}
    {painting ? <TallFrame slug={painting} className="page-opening__painting" /> : null}
    <div className="page-opening__text" data-koi-avoid=""><Label avoid className="page-opening__label"><Dot />{label ?? heading}</Label><h1 className="t-title">{heading}</h1>{lead ? <div className="page-opening__lead t-lead">{lead}</div> : null}{children}</div>
    <div className="page-opening__anchor" data-koi-anchor="" data-koi-hold="" data-koi-size={painting ? '24' : '46'} data-koi-size-phone="80" data-koi-heading={painting ? '195' : '-15'} aria-hidden="true" />
    <p className="page-opening__cue label" data-koi-avoid=""><span>Scroll</span><svg aria-hidden="true" viewBox="0 0 10 44"><path d="M5 0v43M1 38.5l4 4.5 4-4.5" /></svg></p>
  </header>
}
