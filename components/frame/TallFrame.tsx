'use client'

import Link from 'next/link'
import { useState } from 'react'
import { InkPlate } from '@/components/Plate'
import { paintings } from '@/content/paintings'

type Props = { href?: string; label?: string; slug: string; className?: string; backing?: boolean | 'shape' }

/** A painting hung like a scroll: opaque paper behind it, so the koi passes behind it. A linked frame marks hover and focus without changing size. */
export function TallFrame({ href, label, slug, className = '', backing = true }: Props) {
  const [open, setOpen] = useState(false)
  const contents = <><span className="frame__dot" aria-hidden="true" /><span className="frame__clip"><InkPlate plate={`project-${slug}`} fit="cover" focus={paintings[slug] ?? [0.5, 0.5]} layer="over" reveal="enter" backing={backing} className="frame__painting" /></span></>
  if (!href) return <div className={`frame frame--decorative ${className}`} aria-hidden="true">{contents}</div>
  return <Link href={href} className={`frame ${className}`} aria-label={label} data-frame="" data-no-feed="" data-open={open ? '' : undefined}
    onPointerEnter={(event) => { if (event.pointerType !== 'touch') setOpen(true) }}
    onPointerLeave={(event) => setOpen(event.currentTarget.matches(':focus-visible'))}
    onFocus={(event) => setOpen(event.currentTarget.matches(':focus-visible'))} onBlur={() => setOpen(false)}>{contents}</Link>
}
