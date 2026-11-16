import { Inscription } from '@/components/jp/Inscription'
import Link from 'next/link'
import { links, person } from '@/content/person'

const pages = [
  { href: '/work', label: 'Work' },
  { href: '/about', label: 'About' },
  { href: '/audits', label: 'Audits' },
  { href: '/healthcare', label: 'Website fixes for medical groups' },
  { href: '/contact', label: 'Contact' },
]

/** One row: the copyright line, every link, and the colophon in Japanese. */
export function SiteFooter() {
  return (
    <footer className="site-footer" data-no-feed="">
      <div className="site-footer__mark">
        <p className="label">© 2026 {person.name}</p>
        <Inscription className="site-footer__ja" plate="line-colophon" cell={13} />
      </div>
      <nav aria-label="Footer">
        <ul className="site-footer__list label">
          {pages.map((page) => (
            <li key={page.href}>
              <Link href={page.href}>{page.label}</Link>
            </li>
          ))}
          <li>
            <a href={`mailto:${person.email}`}>{person.email}</a>
          </li>
          {links.map((link) => (
            <li key={link.label}>
              <a href={link.href}>{link.label}</a>
            </li>
          ))}
        </ul>
      </nav>
    </footer>
  )
}
