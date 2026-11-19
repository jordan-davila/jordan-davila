import type { CSSProperties } from 'react'
import { InkPlate } from '@/components/Plate'

type Props = { plate: string; anchor: 'tl' | 'tr' | 'bl' | 'br' | 'l' | 'r'; width?: number; phone?: number; tone?: 'ink' | 'soft'; flip?: 'x' | 'y' | 'xy'; window?: [number, number]; className?: string }

/** L9: one ink motif pinned to a corner or an edge of its leaf, under the koi. `width` and `phone` are design pixels at 1440 and 390. */
export function LeafArt({ plate, anchor, width = 560, phone = 260, tone = 'ink', flip, window: span = [0.98, 0.42], className }: Props) {
  return (
    <span className={['leaf__art', `leaf__art--${anchor}`, className].filter(Boolean).join(' ')} style={{ '--art-w': width, '--art-w-phone': phone } as CSSProperties} aria-hidden="true">
      <InkPlate plate={plate} layer="under" reveal="enter" window={span} tone={tone} flip={flip} />
    </span>
  )
}
