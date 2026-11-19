'use client'

import { useRef, type ReactNode } from 'react'
import { useLeafMotion } from './motion'

/** The five leaf layouts. */
export type LeafKind = 'statement' | 'strips' | 'index' | 'band' | 'seal'

type Props = { id?: string; anchor?: string; kind: LeafKind; side?: 'left' | 'right' | 'centre'; tone?: 'paper' | 'night'; wide?: boolean; className?: string; children: ReactNode }

/** One album leaf: a composed sheet with a mark, one subject, one motif and a scroll-run arrival. `anchor` is the section's own id for in-page links, `wide` puts the mark above a full-width body, `wide={false}` keeps a strips leaf's mark beside it. */
export function Leaf({ id, anchor, kind, side = 'left', tone, wide, className, children }: Props) {
  const ref = useRef<HTMLElement>(null)
  useLeafMotion(ref)
  return (
    <section
      ref={ref}
      id={anchor}
      className={['leaf', `leaf--${kind}`, `leaf--${side}`, wide ? 'leaf--wide' : wide === false ? 'leaf--aside' : '', className].filter(Boolean).join(' ')}
      aria-labelledby={id}
      data-leaf=""
      data-tone={tone === 'night' ? 'night' : undefined}
    >
      {children}
    </section>
  )
}
