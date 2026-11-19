import { PathSpots } from '@/components/page/PagePathPoint'
import { KOI_PATHS } from '@/components/page/paths'
import type { ReactNode } from 'react'
import { Leaf } from '@/components/leaf/Leaf'
import { LeafArt } from '@/components/leaf/LeafArt'
import { LeafMark } from '@/components/leaf/LeafMark'
import { Lines } from '@/components/leaf/Lines'

type Props = { id: string; title: string; number: number; text: string; side?: 'left' | 'right'; turn?: number; children?: ReactNode }

/** The motifs a statement leaf can carry on its free edge, by side, dealt by its turn so neighbours differ. */
const MOTIFS = {
  left: [
    { plate: 'leaf-mountain', anchor: 'bl', width: 900, phone: 380 },
    { plate: 'leaf-boat', anchor: 'bl', width: 860, phone: 360 },
  ],
  right: [
    { plate: 'leaf-plum', anchor: 'tr', width: 620, phone: 300 },
    { plate: 'leaf-geese', anchor: 'tr', width: 560, phone: 260 },
  ],
} as const

/** A statement leaf: the mark, one paragraph at display size hung left or right, and one motif on the far edge. */
export function Statement({ id, title, number, text, side = 'left', turn = 0, children }: Props) {
  const motif = MOTIFS[side][(turn >> 1) % 2]
  const size = text.length > 260 ? ' pstatement--long' : text.length < 70 ? ' pstatement--short' : ''
  return (
    <Leaf id={id} kind="statement" side={side} className={`pleaf pstatement${size}`}>
      <LeafMark id={id} title={title} number={number} />
      <div className="pstatement__body">
        <Lines className="leaf__statement pstatement__text">{text}</Lines>
        {children}
      </div>
      <LeafArt plate={motif.plate} anchor={motif.anchor} width={motif.width} phone={motif.phone} className={`pstatement__art pstatement__art--${motif.plate}`} /><PathSpots spots={side === 'left' ? KOI_PATHS.project.statementLeft : KOI_PATHS.project.statementRight} />
    </Leaf>
  )
}
