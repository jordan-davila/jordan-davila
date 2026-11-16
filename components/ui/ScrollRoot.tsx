'use client'

import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { usePathname } from 'next/navigation'
import { useEffect } from 'react'
import { scrollToY, scrollYOf, setLenis } from '@/lib/scroll'
import { prefersReducedMotion } from '@/lib/sideways'
import { updateTones } from '@/lib/tone'

gsap.registerPlugin(ScrollTrigger)

/** Page scrolling for every route: Lenis, in-page anchors, the header's state and the two-tone switch. */
export function ScrollRoot() {
  const pathname = usePathname()

  useEffect(() => {
    const reduced = prefersReducedMotion()
    const lenis = reduced
      ? null
      : new Lenis({ duration: 1.2, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), anchors: false })
    setLenis(lenis)
    lenis?.on('scroll', ScrollTrigger.update)

    const header = document.querySelector<HTMLElement>('[data-site-header]')
    let last = window.scrollY
    const tick = (time: number) => {
      lenis?.raf(time * 1000)
      updateTones()
      if (!header) return
      const y = window.scrollY
      const vertical = document.documentElement.dataset.sheet !== 'sideways'
      const far = vertical && y > window.innerHeight * 0.5
      header.toggleAttribute('data-compact', far)
      if (Math.abs(y - last) > 4) {
        header.toggleAttribute('data-hidden', far && y > last && !header.contains(document.activeElement))
        last = y
      }
    }
    gsap.ticker.add(tick)
    if (lenis) gsap.ticker.lagSmoothing(0)

    const go = (id: string, immediate: boolean) => {
      const target = document.getElementById(id)
      if (!target) return false
      scrollToY(scrollYOf(target), immediate)
      if (!target.matches('a, button, input, select, textarea, [tabindex]')) target.tabIndex = -1
      target.focus({ preventScroll: true })
      return true
    }
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey) return
      const link = (event.target as Element).closest<HTMLAnchorElement>('a[href*="#"]')
      if (!link || link.origin !== location.origin || link.pathname !== location.pathname || link.hash.length < 2) return
      if (!go(decodeURIComponent(link.hash.slice(1)), reduced)) return
      event.preventDefault()
      history.replaceState(null, '', link.hash)
    }
    const onHash = () => {
      if (location.hash.length > 1) go(decodeURIComponent(location.hash.slice(1)), true)
    }
    document.addEventListener('click', onClick)
    window.addEventListener('hashchange', onHash)
    const settle = window.setTimeout(onHash, 160)

    return () => {
      window.clearTimeout(settle)
      document.removeEventListener('click', onClick)
      window.removeEventListener('hashchange', onHash)
      gsap.ticker.remove(tick)
      lenis?.destroy()
      setLenis(null)
    }
  }, [])

  useEffect(() => {
    const id = window.requestAnimationFrame(() => ScrollTrigger.refresh())
    return () => window.cancelAnimationFrame(id)
  }, [pathname])

  return null
}
