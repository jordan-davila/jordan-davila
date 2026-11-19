'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Dot } from '@/components/ui/Dot'
import type { Category, Filter, ProjectEntry, Tag } from '@/content/types'
import { pad } from '@/lib/format'
import { Break, Lane } from './Folio'

type Row = ProjectEntry & { client: string | null; thumb: string | null }
type ClientId = 'all' | Exclude<Category, 'thorium'>
type Props = { rows: Row[]; clientFilters: Filter<ClientId>[]; tagFilters: Filter<Tag>[]; tagLabels: Record<Tag, string> }

/** The filterable work catalogue as a contents table: number, name, what it is, client and years, with a small plate of its painting. */
export function WorkList({ rows, clientFilters, tagFilters, tagLabels }: Props) {
  const [client, setClient] = useState<ClientId>('all')
  const [tag, setTag] = useState<Tag | null>(null)
  const shown = rows.filter((row) => (client === 'all' || row.category === client) && (!tag || row.tags.includes(tag)))
  return (
    <section className="c-sec c-sec--work" aria-label="Projects">
      <Break />
      <div className="c-filters" role="group" aria-label="Filter projects">
        <div className="c-filters__row">
          <span className="c-small c-filters__label">Client</span>
          <ul>{clientFilters.map((f) => <li key={f.id}><button type="button" className="c-chip" aria-pressed={client === f.id} onClick={() => setClient(f.id)}>{client === f.id ? <Dot /> : null}{f.label}</button></li>)}</ul>
        </div>
        <div className="c-filters__row">
          <span className="c-small c-filters__label">Shows</span>
          <ul>{tagFilters.map((f) => <li key={f.id}><button type="button" className="c-chip" aria-pressed={tag === f.id} onClick={() => setTag(tag === f.id ? null : f.id)}>{tag === f.id ? <Dot /> : null}{tagLabels[f.id]}</button></li>)}</ul>
        </div>
        <p className="c-small c-filters__count" aria-live="polite" aria-atomic="true">{pad(shown.length)} of {pad(rows.length)}</p>
      </div>
      {shown.length ? (
        <ol className="c-index">
          {shown.map((row) => (
            <li key={row.slug} className="c-index__row">
              <span className="c-small c-index__number" data-n={pad(row.index)} aria-hidden="true" />
              <h2 className="c-index__name"><Link href={`/work/${row.slug}`} className="c-index__link">{row.name}</Link></h2>
              <p className="c-index__meta">{row.label}</p>
              <p className="c-small c-index__when">{row.years}</p>
              {row.client ? <p className="c-small c-index__place">{row.client}</p> : null}
              {/* eslint-disable-next-line @next/next/no-img-element -- a decorative plate thumbnail, lazy and sized by its box */}
              {row.thumb ? <span className="c-thumb c-index__thumb" aria-hidden="true"><img src={row.thumb} alt="" loading="lazy" decoding="async" draggable={false} /></span> : null}
            </li>
          ))}
        </ol>
      ) : (
        <p className="c-index__empty">No projects match both filters.</p>
      )}
      <Lane y={8} />
      <Lane y={50} />
      <Lane y={96} />
    </section>
  )
}
