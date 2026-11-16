'use client'

import { InkPlate } from '@/components/Plate'
import { useEffect, useRef } from 'react'
import { SIDEWAYS_QUERY } from '@/lib/sideways'
import { RECORD } from './Record'
import { placement } from './placement'

/** The ridge painting, viewport-gated mist loop and 96%-speed far layer. */
export function RecordArt() {
  const root = useRef<HTMLDivElement>(null)
  const far = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const el = root.current
    const clip = video.current
    if (!el || !clip) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const sideways = matchMedia(SIDEWAYS_QUERY)
    let near = false
    let frame = 0
    const play = () => {
      if (!near || reduced.matches || document.hidden) {
        clip.pause()
        return
      }
      if (!clip.getAttribute('src')) {
        clip.src = '/art/ridge-mist.mp4'
        clip.load()
      }
      void clip.play().catch(() => {
        el.dataset.video = 'fallback'
      })
    }
    const ready = () => {
      el.dataset.video = 'playing'
    }
    const failed = () => {
      el.dataset.video = 'fallback'
    }
    const apply = () => {
      if (reduced.matches) {
        clip.pause()
        el.dataset.video = 'fallback'
      } else play()
      if (far.current) far.current.style.transform = 'none'
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        near = entry.isIntersecting
        play()
      },
      { rootMargin: '300px' },
    )
    observer.observe(el)
    const drift = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        if (far.current && sideways.matches && !reduced.matches) {
          const cell = el.parentElement
          const x = cell ? -cell.getBoundingClientRect().left * 0.04 : 0
          far.current.style.transform = `translateX(${x}px)`
        }
      })
    }
    clip.addEventListener('playing', ready)
    clip.addEventListener('error', failed)
    reduced.addEventListener('change', apply)
    sideways.addEventListener('change', apply)
    document.addEventListener('visibilitychange', play)
    window.addEventListener('scroll', drift, { passive: true })
    drift()
    return () => {
      observer.disconnect()
      clip.pause()
      cancelAnimationFrame(frame)
      clip.removeEventListener('playing', ready)
      clip.removeEventListener('error', failed)
      reduced.removeEventListener('change', apply)
      sideways.removeEventListener('change', apply)
      document.removeEventListener('visibilitychange', play)
      window.removeEventListener('scroll', drift)
    }
  }, [])

  return (
    <div ref={root} className="record-art" style={placement(RECORD)}>
      <div ref={far} className="record-art__far">
        <InkPlate plate="paint-ridge-far" layer="under" reveal="enter" className="record-art__plate" />
      </div>
      <div className="record-art__near">
        <InkPlate plate="paint-ridge-near" layer="under" reveal="enter" className="record-art__plate" />
        <video
          ref={video}
          muted
          playsInline
          loop
          preload="none"
          poster="/art/ridge-near.webp"
          aria-hidden="true"
        />
      </div>
      <span className="record-art__sun" />
    </div>
  )
}
