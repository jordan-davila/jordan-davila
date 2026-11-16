import type { CSSProperties } from 'react'
import { InkPlate } from '@/components/Plate'
import { PLATES } from '@/lib/ink/manifest'

type Props = { plate: string; cell?: number; soft?: boolean; className?: string; reveal?: 'enter' | 'load' | 'none'; delay?: number; duration?: number; window?: [number, number]; style?: CSSProperties }

/** A baked inscription sized in character cells (one cell is one column of the plate, 134 px of 96 px writing). */
export function Inscription({ plate, cell = 20, soft, className = '', reveal = 'enter', delay, duration, window, style }: Props) {
  const entry = PLATES[plate]
  const columns = entry?.kind === 'inscription' ? Math.max(1, Math.round(entry.w / 134)) : 1
  return <InkPlate plate={plate} className={`inscription ${className}`} layer="over" reveal={reveal} delay={delay} duration={duration} window={window} tone={soft ? 'soft' : 'ink'} style={{ '--cell': cell, '--cols': columns, ...style } as CSSProperties} />
}
