'use client'

import Link from 'next/link'
import { InkPlate } from '@/components/Plate'
import { paintings } from '@/content/paintings'
import { BleedMedia } from './BleedMedia'
import { useRef, useState } from 'react'
import { KanjiNumber } from '@/components/jp/KanjiNumber'
import { Dot } from '@/components/ui/Dot'
import type { Category, Filter, ProjectEntry, Tag } from '@/content/types'
import { pad } from '@/lib/format'
import { mediaItems } from '@/lib/media'

type Row = ProjectEntry & { client: string | null }
type ClientId = 'all' | Exclude<Category, 'thorium'>
type Props = { rows: Row[]; clientFilters: Filter<ClientId>[]; tagFilters: Filter<Tag>[]; tagLabels: Record<Tag, string> }

/** A filterable work catalogue with a sticky media slice and a moving koi rest. */
export function WorkIndex({ rows, clientFilters, tagFilters, tagLabels }: Props) {
  const [client, setClient] = useState<ClientId>('all')
  const [tag, setTag] = useState<Tag | null>(null)
  const [preview, setPreview] = useState(rows.find((row) => row.media.kind !== 'none'))
  const anchor = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLOListElement>(null)
  const shown = rows.filter((row) => (client === 'all' || row.category === client) && (!tag || row.tags.includes(tag)))
  const select = (row: Row, element: HTMLElement) => {
    setPreview(row)
    if (anchor.current && list.current) anchor.current.style.top = `${element.getBoundingClientRect().top - list.current.getBoundingClientRect().top}px`
  }
  return (
    <>
      <div className="filters" role="group" aria-label="Filter projects">
        <div className="filters__row">
          <span className="label stone filters__label">Client</span>
          <ul>{clientFilters.map((f) => <li key={f.id}><button type="button" className="chip label" aria-pressed={client === f.id} onClick={() => setClient(f.id)}>{client === f.id ? <Dot /> : null}{f.label}</button></li>)}</ul>
        </div>
        <div className="filters__row">
          <span className="label stone filters__label">Shows</span>
          <ul>{tagFilters.map((f) => <li key={f.id}><button type="button" className="chip label" aria-pressed={tag === f.id} onClick={() => setTag(tag === f.id ? null : f.id)}>{tag === f.id ? <Dot /> : null}{tagLabels[f.id]}</button></li>)}</ul>
        </div>
        <p className="label stone filters__count" aria-live="polite" aria-atomic="true">{pad(shown.length)} of {pad(rows.length)}</p>
      </div>
      <div className="work-catalogue grid-12">
        <ol ref={list} className="work-list">
          {shown.map((row) => {
            const item = mediaItems(row)[0]
            return <li key={row.slug} className="work-row">
              <Link className="work-row__link" href={`/work/${row.slug}`} onPointerEnter={(event) => select(row, event.currentTarget)} onFocus={(event) => select(row, event.currentTarget)}>
                <KanjiNumber className="work-row__index" value={row.index} />
                <h2 className="work-row__name t-name">{row.name}</h2>
                <p className="work-row__meta label"><span>{row.years}</span>{row.client ? <span className="work-row__client stone"> · {row.client}</span> : null}</p>
                <p className="work-row__label t-body stone">{row.label}</p>
                {paintings[row.slug] || item ? <span className="work-row__thumbnail">{paintings[row.slug] ? <InkPlate plate={`project-${row.slug}`} fit="cover" focus={paintings[row.slug]} /> : item ? <BleedMedia item={item} index={row.index} /> : null}</span> : null}
              </Link>
            </li>
          })}
        </ol>
        <div ref={anchor} className="work-catalogue__anchor" data-koi-anchor="" data-koi-size="20" aria-hidden="true" />
        <aside className="work-preview" aria-label="Project preview">
          {preview ? <Link href={`/work/${preview.slug}`} aria-label={preview.name} className="work-preview__link" key={preview.slug}>{paintings[preview.slug] ? <InkPlate plate={`project-${preview.slug}`} fit="cover" focus={paintings[preview.slug]} className="work-preview__painting" /> : mediaItems(preview)[0] ? <BleedMedia item={mediaItems(preview)[0]} index={preview.index} /> : null}</Link> : null}
        </aside>
        {shown.length === 0 ? <p className="label stone work-empty">No projects match both filters.</p> : null}
      </div>
    </>
  )
}
