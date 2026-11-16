'use client'

import { useEffect, useRef, type CSSProperties } from 'react'
import { createStage, type Stage } from '@/lib/koi/stage'

// Inline so no page rule can unseat the contract. 100lvh keeps a phone's collapsing toolbar from resizing the buffer.
const BASE: CSSProperties = { display: 'block', inset: 0, width: '100%', pointerEvents: 'none', userSelect: 'none' }
const FIXED: CSSProperties = { ...BASE, position: 'fixed', height: '100lvh' }
const CONTAINED: CSSProperties = { ...BASE, position: 'absolute', height: '100%' }

/** Props of the stage. `pin` holds every reveal at one progress (the lab), `lead` wins when several stages are mounted. */
export type InkStageProps = { mode?: 'fixed' | 'contained'; className?: string; debug?: boolean; lead?: boolean; pin?: number | null }

/** The ink stage: one canvas that draws the wash, the plates under the koi, the koi, and the plates over it. `fixed` fills the viewport, `contained` fills the caller's box. Only one stage runs per page. */
export function InkStage({ mode = 'fixed', className, debug = false, lead = false, pin = null }: InkStageProps) {
  const ref = useRef<HTMLCanvasElement>(null)
  const stage = useRef<Stage | null>(null)

  useEffect(() => {
    if (!ref.current) return
    const made = createStage(ref.current, { debug })
    stage.current = made
    return () => { stage.current = null; made.destroy() }
  }, [debug])

  useEffect(() => { stage.current?.ink?.setPin(pin) }, [pin, debug])

  return <canvas ref={ref} aria-hidden="true" style={mode === 'contained' ? CONTAINED : FIXED} data-koi-lead={lead ? '' : undefined} className={['koi-stage', 'ink-stage', `koi-stage--${mode}`, className].filter(Boolean).join(' ')} />
}
