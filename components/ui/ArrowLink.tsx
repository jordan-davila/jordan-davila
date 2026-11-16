import Link from 'next/link'
import type { ReactNode } from 'react'

type Props = {
  href: string
  children: ReactNode
  direction?: 'right' | 'down' | 'out'
  className?: string
}

const paths = {
  right: { box: '0 0 44 10', d: 'M0 5h43M38.5 1l4.5 4-4.5 4' },
  down: { box: '0 0 10 44', d: 'M5 0v43M1 38.5l4 4.5 4-4.5' },
  out: { box: '0 0 12 12', d: 'M1 11 11 1M4 1h7v7' },
}

/** Label text with a thin arrow. */
export function ArrowLink({ href, children, direction = 'right', className }: Props) {
  const arrow = paths[direction]
  const inner = (
    <>
      <span className="arrow-link__row">
        <span className="arrow-link__label label">{children}</span>
        <svg className="arrow-link__arrow" viewBox={arrow.box} aria-hidden="true">
          <path d={arrow.d} vectorEffect="non-scaling-stroke" />
        </svg>
      </span>
    </>
  )
  const classes = ['arrow-link', className].filter(Boolean).join(' ')
  return href.startsWith('/') && !href.startsWith('/resume') ? (
    <Link href={href} className={classes} data-direction={direction} data-koi-avoid="">
      {inner}
    </Link>
  ) : (
    <a href={href} className={classes} data-direction={direction} data-koi-avoid="">
      {inner}
    </a>
  )
}
