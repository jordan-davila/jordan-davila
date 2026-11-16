'use client'

import { useEffect, useRef, type RefObject } from 'react'
import { plateMedia } from '@/lib/ink/plates'

/** Hands a plate's DOM media to the stage and marks the media so the stage's copy replaces it on screen. */
export function InkMedia({ media }: { media: RefObject<HTMLVideoElement | HTMLImageElement | null> }) {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const box = ref.current?.parentElement, el = media.current
    if (!box || !el) return
    plateMedia.set(box, el)
    el.setAttribute('data-ink-media', '')
    box.setAttribute('data-ink-media-on', '')
    return () => { plateMedia.delete(box); el.removeAttribute('data-ink-media'); box.removeAttribute('data-ink-media-on') }
  }, [media])

  return <span ref={ref} hidden />
}
