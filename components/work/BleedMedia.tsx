'use client'

import { useEffect, useRef, type CSSProperties } from 'react'
import { InkPlate } from '@/components/Plate'
import type { MediaItem } from '@/lib/media'

/** Full-colour media shared by the ink stage, retaining a plain DOM fallback. */
export function BleedMedia({ item, alt = '', index = 0, className = '', focus }: { item: MediaItem; alt?: string; index?: number; className?: string; focus?: [number, number] }) {
  const root = useRef<HTMLDivElement>(null)
  const media = useRef<HTMLVideoElement | HTMLImageElement>(null)
  useEffect(() => {
    const video = media.current
    const element = root.current
    if (!(video instanceof HTMLVideoElement) || !element) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const controls = () => { video.controls = document.documentElement.dataset.ink !== 'on' }
    const stage = new MutationObserver(controls)
    stage.observe(document.documentElement, { attributes: true, attributeFilter: ['data-ink'] })
    controls()
    let near = false
    const update = () => {
      if (near && !reduced.matches && !document.hidden) void video.play().catch(() => {})
      else video.pause()
    }
    const observer = new IntersectionObserver(([entry]) => { near = entry.isIntersecting; update() }, { rootMargin: '200px 0px' })
    observer.observe(element)
    reduced.addEventListener('change', update)
    document.addEventListener('visibilitychange', update)
    return () => { observer.disconnect(); stage.disconnect(); video.pause(); reduced.removeEventListener('change', update); document.removeEventListener('visibilitychange', update) }
  }, [item.src])
  return <div ref={root} className={`bleed-media ${className}`} data-no-feed="" style={focus ? { '--media-focus': `${focus[0] * 100}% ${focus[1] * 100}%` } as CSSProperties : undefined}>
    {item.kind === 'video' ? <video ref={(node) => { media.current = node }} className="bleed-media__source" data-ink-media="" src={item.src} poster={item.poster} muted loop playsInline controls preload="metadata" aria-label={alt || undefined} width={item.w} height={item.h} /> :
      // eslint-disable-next-line @next/next/no-img-element -- the ink stage needs the original image element as its texture source
      <img ref={(node) => { media.current = node }} className="bleed-media__source" data-ink-media="" src={item.src} alt={alt} width={item.w} height={item.h} loading="lazy" decoding="async" />}
    <InkPlate plate={`bleed-${(index % 4) + 1}`} media={media} layer="over" reveal="enter" fit="cover" focus={focus} className="bleed-media__plate" />
  </div>
}
