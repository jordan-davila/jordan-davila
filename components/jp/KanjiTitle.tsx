import { ja } from '@/content/japanese'
import { InkPlate } from '@/components/Plate'
import { Inscription } from './Inscription'

export type TitleKey = keyof typeof ja.titles
export type CaptionKey = keyof typeof ja.lines | keyof typeof ja.person | TitleKey

type Props = {
  title: TitleKey
  caption?: CaptionKey
  captionSide?: 'left' | 'right'
  captionAlign?: 'start' | 'end'
  className?: string
  reveal?: 'enter' | 'load' | 'none'
}

/** A giant brushed title with an optional inscription, sized by the source character count. */
export function KanjiTitle({ title, caption, captionSide = 'left', captionAlign = 'start', className, reveal = 'enter' }: Props) {
  const count = Math.min(6, Math.max(1, ja.titles[title].length))
  const captionPlate = caption ? `${caption in ja.titles ? 'title' : 'line'}-${caption}` : undefined
  return <div className={['kanji-title', className].filter(Boolean).join(' ')} data-count={count} data-caption-side={captionSide} data-caption-align={captionAlign} aria-hidden="true">
    <InkPlate className="kanji-title__glyphs" plate={`title-${title}`} layer="over" reveal={reveal} duration={reveal === 'load' ? 1.4 : undefined} />
    {captionPlate ? <div className="kanji-title__caption"><Inscription plate={captionPlate} cell={13} /></div> : null}
  </div>
}
