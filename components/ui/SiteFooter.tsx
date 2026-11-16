import type { ReactNode } from 'react'
import { Inscription } from '@/components/jp/Inscription'
import Link from 'next/link'
import { links, person } from '@/content/person'

const pages = [
  { href: '/work', label: 'Work' },
  { href: '/about', label: 'About' },
  { href: '/audits', label: 'Audits' },
  { href: '/contact', label: 'Contact' },
]

/** One row: the copyright line, every link, and the colophon in Japanese. */
export function SiteFooter({ column = false, children }: { column?: boolean; children?: ReactNode }) {
  return (
    <footer className={`site-footer${column ? ' site-footer--column' : ''}`} data-no-feed="">
      <div className="site-footer__mark">
        <p className="label" data-koi-avoid="">© 2026 {person.name}</p>
        {!column && <Inscription className="site-footer__ja" plate="line-colophon" cell={13} />}
      </div>
      <nav aria-label="Footer">
        <ul className="site-footer__list label">
          {pages.map((page) => (
            <li key={page.href}>
              <Link href={page.href} data-koi-avoid="">{page.label}</Link>
            </li>
          ))}
          <li>
            <a href={`mailto:${person.email}`} data-koi-avoid="">Email</a>
          </li>
          {links.map((link) => (
            <li key={link.label}>
              <a href={link.href} data-koi-avoid="">{link.label}</a>
            </li>
          ))}
        </ul>
      </nav>
      {children}
    </footer>
  )
}
