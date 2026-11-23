import type { ReactNode } from 'react'
import Link from 'next/link'
import { links, person } from '@/content/person'

const pages = [
  { href: '/work', label: 'Work' },
  { href: '/about', label: 'About' },
  { href: '/ai-agents', label: 'AI agents' },
  { href: '/audits', label: 'Website audits' },
  { href: '/contact', label: 'Contact' },
]

/** One row: the copyright line and every link. */
export function SiteFooter({ column = false, children }: { column?: boolean; children?: ReactNode }) {
  return (
    <footer className={`site-footer${column ? ' site-footer--column' : ''}`} data-no-feed="">
      <div className="site-footer__mark">
        <p className="label" data-koi-avoid="">© 2026 {person.name}</p>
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
          {links.filter((link) => link.href !== person.resume).map((link) => (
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
