'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const PAGES = ['/about', '/audits', '/work', '/work/zacapa-rum', '/work/galaxy-gravity']
const VERSIONS = [['', 'Leaves'], ['/a', 'A'], ['/b', 'B'], ['/c', 'C']] as const

/** Round 5 comparison switch: the same page in the current build and in body versions A, B and C. */
export function VariantBar() {
  const pathname = usePathname()
  const match = pathname.match(/^\/([abc])(\/.*)$/)
  const page = match ? match[2] : pathname
  const current = match ? `/${match[1]}` : ''
  if (!PAGES.includes(page)) return null
  return (
    <nav className="variant-bar" aria-label="Body versions" data-no-feed="">
      <span className="variant-bar__label">Body</span>
      {VERSIONS.map(([prefix, label]) => (
        <Link key={label} href={`${prefix}${page}`} aria-current={prefix === current ? 'page' : undefined} className="variant-bar__link">{label}</Link>
      ))}
    </nav>
  )
}
