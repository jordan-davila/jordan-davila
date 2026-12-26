'use client'

import { useSyncExternalStore } from 'react'
import { isStill, onMotion, setStill } from '@/lib/motion'

/** The button that pauses and plays everything that moves. */
export function MotionToggle({ className }: { className?: string }) {
  const still = useSyncExternalStore(onMotion, isStill, () => false)
  return (
    <button type="button" className={['motion-toggle label', className].filter(Boolean).join(' ')} onClick={() => setStill(!still)}>
      {still ? 'Play motion' : 'Pause motion'}
    </button>
  )
}
