'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { InkPlate } from '@/components/Plate'
import { paintings } from '@/content/paintings'
import { hangScroll } from './hang'

type Props = { href?: string; label?: string; slug: string; className?: string; backing?: boolean | 'shape'; hang?: number }

/** A painting hung like a scroll: opaque paper behind it, so the koi passes behind it. A linked frame marks hover and focus without changing size. With `hang` (its weight) it waits rolled up, unrolls when the visitor comes close and swings with the scroll. */
export function TallFrame({ href, label, slug, className = '', backing = true, hang }: Props) {
  const [open, setOpen] = useState(false)
  const frame = useRef<HTMLAnchorElement & HTMLDivElement>(null)
  const hung = hang !== undefined
  useEffect(() => (hang === undefined || !frame.current ? undefined : hangScroll(frame.current, hang)), [hang])
  const contents = <><span className="frame__dot" aria-hidden="true" /><span className="frame__clip"><InkPlate plate={`project-${slug}`} fit="cover" focus={paintings[slug] ?? [0.5, 0.5]} layer="over" reveal="enter" backing={backing} hang={hung} className="frame__painting" /></span>{hung ? <span className="frame__hang" aria-hidden="true"><span className="frame__side" /><span className="frame__tone" /><span className="frame__rod" /><span className="frame__roll" /><span className="frame__rod frame__rod--bottom" /></span> : null}</>
  const base = hung ? 'frame frame--hang' : 'frame'
  if (!href) return <div ref={frame} className={`${base} frame--decorative ${className}`} aria-hidden="true" data-hang={hung ? 'rolled' : undefined}>{contents}</div>
  return <Link ref={frame} href={href} className={`${base} ${className}`} aria-label={label} data-frame="" data-no-feed="" data-open={open ? '' : undefined} data-hang={hung ? 'rolled' : undefined}
    onPointerEnter={(event) => { if (event.pointerType !== 'touch') setOpen(true) }}
    onPointerLeave={(event) => setOpen(event.currentTarget.matches(':focus-visible'))}
    onFocus={(event) => setOpen(event.currentTarget.matches(':focus-visible'))} onBlur={() => setOpen(false)}>{contents}</Link>
}
