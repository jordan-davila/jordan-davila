'use client'

import { Inscription } from '@/components/jp/Inscription'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'
import type { CSSProperties, MouseEvent } from 'react'
import { person } from '@/content/person'
import { lockScroll } from '@/lib/scroll'
import { BookButton } from './BookButton'
import { MotionToggle } from './MotionToggle'
import { Seal } from './Seal'

const nav = [
  { href: '/work', label: 'Work', plate: "title-work" },
  { href: '/sites', label: 'Sites', plate: "title-websites" },
  { href: '/ai-agents', label: 'Agents', plate: "title-workflows" },
  { href: '/about', label: 'About', plate: "title-about" },
  { href: '/contact', label: 'Contact', plate: "title-contact" },
]

/** The hanging header: seal and name on the left, the five pages with their Japanese on the right, the phone menu. Each item turns to paper on ink while it is over a night area. */
export function SiteHeader() {
  const pathname = usePathname()
  const menu = useRef<HTMLDialogElement>(null)
  const current = (href: string) => pathname === href || pathname.startsWith(`${href}/`)

  useEffect(() => {
    const dialog = menu.current
    if (!dialog) return
    const onClose = () => lockScroll(false)
    dialog.addEventListener('close', onClose)
    return () => {
      dialog.removeEventListener('close', onClose)
      lockScroll(false)
    }
  }, [])

  useEffect(() => {
    menu.current?.close()
  }, [pathname])

  const open = () => {
    menu.current?.showModal()
    lockScroll(true)
  }
  const close = () => menu.current?.close()
  // The paper round the links is the backdrop: a press on it closes the menu.
  const onMenu = (event: MouseEvent<HTMLDialogElement>) => {
    if (!(event.target as Element).closest('a, button')) close()
  }

  return (
    <header className="site-header" data-site-header="">
      <div className="site-header__half">
        <Link href="/" className="wordmark" aria-label={`${person.name}, home`} data-tone-watch="">
          <Seal className="seal" />
          <span className="wordmark__name label" data-over-ink="">{person.name}</span>
        </Link>
      </div>
      <div className="site-header__half">
        <nav aria-label="Primary" className="nav">
          <ul className="nav__list">
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="nav__link"
                  aria-current={current(item.href) ? 'page' : undefined}
                  data-tone-watch=""
                >
                  <span className="nav__dot" aria-hidden="true" />
                  <span className="nav__en label" data-over-ink="">{item.label}</span>
                  <Inscription className="nav__ja" plate={item.plate} cell={13} reveal="none" />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <button type="button" className="menu-toggle label" aria-haspopup="dialog" data-tone-watch="" data-over-ink="" onClick={open}>
          Menu
        </button>
      </div>
      <dialog ref={menu} className="menu" aria-label="Menu" data-no-feed="" onClick={onMenu}>
        <div className="menu__top">
          <Link href="/" className="wordmark" aria-label={`${person.name}, home`} onClick={close}>
            <Seal className="seal" />
            <span className="wordmark__name label">{person.name}</span>
          </Link>
          <button type="button" className="menu-toggle label" onClick={close}>
            Close
          </button>
        </div>
        <nav aria-label="Menu">
          <ul className="menu__list">
            {nav.map((item, n) => (
              <li key={item.href} className="menu__item" style={{ '--n': n } as CSSProperties}>
                <Link
                  href={item.href}
                  className="menu__link"
                  aria-current={current(item.href) ? 'page' : undefined}
                  onClick={close}
                >
                  <span className="menu__en">{item.label}</span>
                  <Inscription className="menu__ja" plate={item.plate} cell={13} reveal="none" />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="menu__foot menu__item" style={{ '--n': 5 } as CSSProperties}>
          <BookButton />
          <a className="label link" href={`mailto:${person.email}`}>
            {person.email}
          </a>
          <MotionToggle className="menu__motion" />
        </div>
      </dialog>
    </header>
  )
}
