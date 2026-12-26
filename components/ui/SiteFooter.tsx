import type { ReactNode } from 'react'
import Link from 'next/link'
import { links, person } from '@/content/person'
import { MotionToggle } from './MotionToggle'

const pages = [
  { href: '/work', label: 'Work' },
  { href: '/sites', label: 'Sites' },
  { href: '/ai-agents', label: 'Agents' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
  { href: '/privacy', label: 'Privacy' },
]

/** One row: the copyright line, every link and the motion switch. On the home's last panel a column. */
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
          {links.map((link) => (
            <li key={link.label}>
              <a href={link.href} data-koi-avoid="">{link.label}</a>
            </li>
          ))}
        </ul>
      </nav>
      <MotionToggle className="site-footer__motion" />
      {children}
    </footer>
  )
}
