'use client'

import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '@/lib/sideways'

gsap.registerPlugin(ScrollTrigger)

/** The next door's arrival: one scrubbed, reversible run that opens the painting and lifts the name as the door enters. */
export function DoorMotion() {
  const mark = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const door = mark.current?.closest<HTMLElement>('[data-door]')
    if (!door || prefersReducedMotion() || document.documentElement.dataset.ink === 'off') return
    door.dataset.doorMotion = ''
    const tween = gsap.fromTo(door, { '--door-p': 0 }, { '--door-p': 1, ease: 'none', scrollTrigger: { trigger: door, start: 'top 96%', end: 'top 24%', scrub: true } })
    return () => { tween.scrollTrigger?.kill(); tween.kill(); delete door.dataset.doorMotion; door.style.removeProperty('--door-p') }
  }, [])
  return <span ref={mark} hidden />
}
