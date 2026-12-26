'use client'

import gsap from 'gsap'
import Lenis from 'lenis'
import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'
import { isStill, onMotion } from '@/lib/motion'
import { frameClock, getLenis, runFollowers, scrollToY, scrollYOf, setLenis, SCROLL_TUNING, scrollEase } from '@/lib/scroll'
import { updateTones } from '@/lib/tone'

/** Page scrolling for every route: Lenis, in-page anchors, the header's state and the two-tone switch. */
export function ScrollRoot() {
  const pathname = usePathname()
  const first = useRef(true)
  const popped = useRef(false)

  useEffect(() => {
    let lenis: Lenis | null = null
    const configure = () => {
      lenis?.destroy()
      const t = SCROLL_TUNING
      lenis = isStill() || !t.enabled ? null : new Lenis({ duration: t.duration, easing: scrollEase, wheelMultiplier: t.wheel, touchMultiplier: t.touch, smoothWheel: t.smoothWheel, anchors: false })
      setLenis(lenis)
      if (document.documentElement.style.overflow === 'hidden') lenis?.stop()
    }
    configure()
    const offMotion = onMotion(configure)
    window.addEventListener('nijimi:scroll-tuning', configure)

    const header = document.querySelector<HTMLElement>('[data-site-header]')
    let last = window.scrollY
    const tick = () => {
      const now = frameClock()
      lenis?.raf(now)
      runFollowers(now)
      updateTones()
      if (!header) return
      const y = window.scrollY
      const vertical = document.documentElement.dataset.sheet !== 'sideways'
      // In a low window the header would lie on the type right away, so there it goes with the first pull.
      const far = vertical && y > (window.innerHeight < 576 ? 40 : window.innerHeight * 0.5)
      header.toggleAttribute('data-compact', far)
      if (Math.abs(y - last) > 4) {
        header.toggleAttribute('data-hidden', far && y > last && !header.contains(document.activeElement))
        last = y
      }
    }
    // First on the ticker: the koi stage reads the page after Lenis has scrolled it in the same frame.
    gsap.ticker.add(tick, false, true)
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
      if (!go(decodeURIComponent(link.hash.slice(1)), isStill())) return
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
      window.removeEventListener('nijimi:scroll-tuning', configure)
      offMotion()
      lenis?.destroy()
      setLenis(null)
    }
  }, [])

  useEffect(() => {
    const onPop = () => { popped.current = true }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  // A new page starts at its top: Lenis would otherwise carry the last page's position over. Back and forward keep theirs.
  useEffect(() => {
    if (first.current) first.current = false
    else if (!popped.current && location.hash.length < 2) {
      getLenis()?.scrollTo(0, { immediate: true, force: true })
      window.scrollTo(0, 0)
    }
    popped.current = false
  }, [pathname])

  return null
}
