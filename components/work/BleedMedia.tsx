'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { InkPlate } from '@/components/Plate'
import type { MediaItem } from '@/lib/media'
import { isStill, onMotion } from '@/lib/motion'

/** Full-colour media shared by the ink stage, retaining a plain DOM fallback. A clip shows its poster, loads when it is within one screen, plays near the window and rests while motion is still. */
export function BleedMedia({ item, alt = '', index = 0, className = '', focus, frame }: { item: MediaItem; alt?: string; index?: number; className?: string; focus?: [number, number]; frame?: CSSProperties }) {
  const root = useRef<HTMLDivElement>(null)
  const media = useRef<HTMLVideoElement | HTMLImageElement>(null)
  const intent = useRef<'play' | 'pause' | null>(null)
  const [playing, setPlaying] = useState(false)
  useEffect(() => {
    const video = media.current
    const element = root.current
    if (!(video instanceof HTMLVideoElement) || !element) return
    video.controls = false
    let near = false
    const update = () => {
      if (near && intent.current !== 'pause' && (!isStill() || intent.current === 'play') && !document.hidden) void video.play().catch(() => {})
      else video.pause()
    }
    const warm = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || isStill()) return
      video.preload = 'auto'
      warm.disconnect()
    }, { rootMargin: '100% 0px' })
    const view = new IntersectionObserver(([entry]) => { near = entry.isIntersecting; update() }, { rootMargin: '200px 0px' })
    warm.observe(element)
    view.observe(element)
    const off = onMotion((still) => { if (still && intent.current !== 'pause') intent.current = null; update() })
    document.addEventListener('visibilitychange', update)
    return () => { warm.disconnect(); view.disconnect(); video.pause(); off(); document.removeEventListener('visibilitychange', update) }
  }, [item.src])
  const toggle = () => {
    const video = media.current
    if (!(video instanceof HTMLVideoElement)) return
    intent.current = video.paused ? 'play' : 'pause'
    if (intent.current === 'play') void video.play().catch(() => {})
    else video.pause()
  }
  return <><div ref={root} className={`bleed-media ${className}`} data-no-feed="" style={{ ...frame, ...(focus ? { '--media-focus': `${focus[0] * 100}% ${focus[1] * 100}%` } : {}) } as CSSProperties}>
    {item.kind === 'video' ? <video ref={(node) => { media.current = node }} className="bleed-media__source" data-ink-media="" src={item.src} poster={item.poster} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} muted loop playsInline controls preload="none" aria-label={alt || undefined} width={item.w} height={item.h} /> :
      // eslint-disable-next-line @next/next/no-img-element -- the ink stage needs the original image element as its texture source
      <img ref={(node) => { media.current = node }} className="bleed-media__source" data-ink-media="" src={item.src} srcSet={item.small ? `${item.small} 800w, ${item.src} ${item.w}w` : undefined} sizes={item.small ? "(min-width: 64rem) 90vw, 100vw" : undefined} alt={alt} width={item.w} height={item.h} loading="lazy" decoding="async" />}
    <InkPlate plate={`bleed-${(index % 4) + 1}`} media={media} layer="over" reveal="enter" fit="cover" focus={focus} className="bleed-media__plate" />
  </div>{item.kind === 'video' ? <button type="button" className="a-media__toggle" data-playing={playing ? '' : undefined} onClick={toggle} aria-label={`${playing ? 'Pause' : 'Play'} ${alt}`}>{playing ? 'Pause' : 'Play'}</button> : null}</>
}
